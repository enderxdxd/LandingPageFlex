import { NextRequest, NextResponse } from 'next/server'
import { rateLimit } from '@/lib/api/security'

/**
 * Repasse dos PDFs de grade de aulas.
 *
 * A grade vivia num `<iframe>` apontando para o Firebase Storage. O Chrome do
 * Android não desenha PDF dentro de iframe: com 98% do acesso pelo celular,
 * quase todo mundo via uma caixa branca no lugar da grade. A página agora
 * desenha as folhas com o pdf.js, e para isso o navegador precisa LER o
 * arquivo — o que o bucket barra por CORS. Esta rota busca no servidor e
 * devolve na mesma origem.
 *
 * Só passa PDF da pasta `schedules/` do bucket do próprio projeto. Com a
 * origem livre, isto viraria um proxy aberto para qualquer endereço.
 */

const BUCKET = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
const MAX_BYTES = 20 * 1024 * 1024

function isScheduleFile(url: URL) {
  if (!BUCKET) return false
  return (
    url.protocol === 'https:' &&
    url.hostname === 'firebasestorage.googleapis.com' &&
    url.pathname.startsWith(`/v0/b/${BUCKET}/o/schedules%2F`) &&
    url.pathname.endsWith('.pdf') &&
    !/\.\.|%2e%2e/i.test(url.pathname) &&
    url.searchParams.get('alt') === 'media'
  )
}

export async function GET(request: NextRequest) {
  const limited = rateLimit(request, { scope: 'grade-pdf', limit: 60, windowMs: 10 * 60 * 1000 })
  if (limited) return limited

  let url: URL
  try {
    url = new URL(request.nextUrl.searchParams.get('src') ?? '')
  } catch {
    return NextResponse.json({ error: 'Arquivo inválido.' }, { status: 400 })
  }
  if (!isScheduleFile(url)) {
    return NextResponse.json({ error: 'Arquivo não permitido.' }, { status: 400 })
  }

  const upstream = await fetch(url, { cache: 'no-store' }).catch(() => null)
  if (!upstream?.ok) {
    return NextResponse.json({ error: 'Grade indisponível no momento.' }, { status: 502 })
  }
  if (Number(upstream.headers.get('content-length') ?? 0) > MAX_BYTES) {
    return NextResponse.json({ error: 'Arquivo grande demais.' }, { status: 413 })
  }

  const body = await upstream.arrayBuffer()
  // confere a assinatura em vez de confiar no content-type do upload
  const head = new TextDecoder().decode(new Uint8Array(body, 0, Math.min(5, body.byteLength)))
  if (body.byteLength > MAX_BYTES || head !== '%PDF-') {
    return NextResponse.json({ error: 'Arquivo inválido.' }, { status: 415 })
  }

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'application/pdf',
      // a URL do Firebase troca de token a cada novo upload, então uma hora
      // de cache na borda não segura grade velha depois de uma atualização
      'Cache-Control': 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400',
    },
  })
}
