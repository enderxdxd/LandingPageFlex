'use client'

/**
 * As folhas da grade, desenhadas na página.
 *
 * Substitui o `<iframe>` do PDF, que no Chrome do Android fica em branco. O
 * pdf.js só é baixado aqui, sob demanda, e lê o arquivo pela rota
 * `/api/grade-pdf` (o bucket não libera CORS).
 *
 * Cada página vira um canvas na largura da coluna, com densidade de sobra
 * para a pinça: a grade tem letra miúda e o gesto natural no celular é
 * ampliar com dois dedos, não procurar um botão de zoom.
 */

import { useEffect, useRef, useState } from 'react'

type Status = 'loading' | 'ready' | 'error'

interface PdfSheetProps {
  /** endereço do PDF no Firebase Storage */
  src: string
  /** nome lido pelo leitor de tela em cada folha */
  title: string
}

export default function PdfSheet({ src, title }: PdfSheetProps) {
  const holder = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<Status>('loading')

  useEffect(() => {
    const el = holder.current
    if (!el) return

    let cancelled = false
    let destroy: (() => void) | undefined
    el.replaceChildren()
    setStatus('loading')

    ;(async () => {
      try {
        const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
        pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js'

        const task = pdfjs.getDocument({
          url: `/api/grade-pdf?src=${encodeURIComponent(src)}`,
          isEvalSupported: false,
        })
        destroy = () => void task.destroy()
        const doc = await task.promise
        if (cancelled) return

        const width = el.clientWidth
        const density = Math.min(3, (window.devicePixelRatio || 1) * 1.5)

        for (let n = 1; n <= doc.numPages; n++) {
          const page = await doc.getPage(n)
          if (cancelled) return

          const scale = (width / page.getViewport({ scale: 1 }).width) * density
          const viewport = page.getViewport({ scale })
          const canvas = document.createElement('canvas')
          canvas.width = Math.floor(viewport.width)
          canvas.height = Math.floor(viewport.height)
          canvas.className = 'schedule-sheet-page'
          canvas.setAttribute('role', 'img')
          canvas.setAttribute(
            'aria-label',
            doc.numPages > 1 ? `${title}, página ${n} de ${doc.numPages}` : title
          )

          const context = canvas.getContext('2d')
          if (!context) throw new Error('canvas indisponível')
          await page.render({ canvasContext: context, viewport }).promise
          if (cancelled) return

          el.appendChild(canvas)
          if (n === 1) setStatus('ready')
        }
      } catch {
        if (!cancelled) setStatus('error')
      }
    })()

    return () => {
      cancelled = true
      destroy?.()
    }
  }, [src, title])

  return (
    <div className="schedule-sheet" data-status={status}>
      <div ref={holder} className="schedule-sheet-pages" />

      {status === 'loading' && (
        <div className="schedule-sheet-wait" role="status">
          <span className="schedule-spinner" aria-hidden="true" />
          Abrindo a grade…
        </div>
      )}

      {status === 'error' && (
        <div className="schedule-sheet-wait" role="alert">
          <p>Não deu para mostrar a grade aqui.</p>
          <a className="btn btn-primary" href={src} target="_blank" rel="noopener noreferrer">
            Abrir o PDF
          </a>
        </div>
      )}
    </div>
  )
}
