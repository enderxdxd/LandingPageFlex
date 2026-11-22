'use client'

import { usePathname } from 'next/navigation'
import { ReactNode, useEffect } from 'react'
import Header from '@/components/layout/Header'
import FooterNocturne from '@/components/layout/FooterNocturne'
import MobileActionBar from '@/components/layout/MobileActionBar'
import WhatsAppFab from '@/components/layout/WhatsAppFab'
import CookieBanner from '@/components/CookieBanner'

export default function LayoutWrapper({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isAppRoute = pathname.startsWith('/chamados') || pathname.startsWith('/admin')
  /* Todo o site público usa o tema escuro. O ramo do site antigo (outro
     menu, outro rodapé, tema claro) sobrou só para as páginas legais e a 404,
     que agora também são do tema — e o menu antigo, importado aqui, levava o
     framer-motion para o pacote de TODAS as páginas mesmo sem aparecer. */
  const isNocturneRoute = !isAppRoute

  useEffect(() => {
    /**
     * `theme-color` pinta a barra do navegador no mobile. As rotas nocturne são
     * escuras e as legadas são claras, então uma meta estática estaria errada
     * para metade do site — ela acompanha o tema aqui, junto do data-attribute.
     */
    const meta =
      document.querySelector<HTMLMetaElement>('meta[name="theme-color"]') ??
      document.head.appendChild(
        Object.assign(document.createElement('meta'), { name: 'theme-color' })
      )

    if (isNocturneRoute) {
      document.documentElement.dataset.theme = 'nocturne'
      meta.content = '#161826'
      return () => {
        delete document.documentElement.dataset.theme
      }
    }

    delete document.documentElement.dataset.theme
    meta.content = '#ffffff'
  }, [isNocturneRoute])

  if (isAppRoute) {
    return <>{children}</>
  }

  return (
    <>
      <div className="nocturne">
        <Header />
        <main id="conteudo" tabIndex={-1}>{children}</main>
        <FooterNocturne />
        {/* fixos na tela, mas dentro de um marco: o leitor de tela anuncia
            "Atalhos de contato" em vez de achar dois botões soltos */}
        <aside aria-label="Atalhos de contato">
          <MobileActionBar />
          <WhatsAppFab />
        </aside>
      </div>
      <CookieBanner />
    </>
  )
}
