/**
 * Moldura das páginas legais — privacidade, termos, cookies e normas.
 *
 * Elas ainda viviam no site antigo: outro menu, outro logo, tema claro, ícone
 * de cookie laranja e cartões com sombra para cada parágrafo. Quem clicava no
 * rodapé saía da Flex e caía num site diferente. Aqui o texto é o mesmo, palavra
 * por palavra; muda só a moldura, que agora é a do resto do site: título
 * grande, coluna de leitura em 70 caracteres e os outros documentos no fim.
 *
 * A classe `print-area` cobre o artigo inteiro: imprimir ou salvar em PDF leva
 * título e data junto, e os controles marcados `no-print` ficam de fora.
 */

import type { ReactNode } from 'react'
import Link from 'next/link'
import ArrowIcon from '@/components/shared/ArrowIcon'

const DOCUMENTS = [
  { href: '/privacy-policy', label: 'Política de Privacidade' },
  { href: '/termos-uso', label: 'Termos de Uso' },
  { href: '/politica-cookies', label: 'Política de Cookies' },
  { href: '/normas-utilizacao', label: 'Normas de Utilização' },
  { href: '/normas-personal-trainer', label: 'Normas de Conduta de Personal Trainer' },
]

interface LegalPageProps {
  title: string
  /** endereço desta página, para não listá-la entre os outros documentos */
  current: string
  lead?: string
  updated?: string
  /** controles que ficam fora da impressão (imprimir, preferências) */
  actions?: ReactNode
  children: ReactNode
}

export default function LegalPage({ title, current, lead, updated, actions, children }: LegalPageProps) {
  return (
    <article className="legal-page print-area">
      <div className="legal-inner">
        <Link className="back-link no-print" href="/">
          <ArrowIcon back /> Página inicial
        </Link>

        <header className="legal-head">
          <h1 className="page-title">{title}</h1>
          {lead && <p className="page-lead">{lead}</p>}
          {updated && <p className="legal-updated">Última atualização: {updated}</p>}
          {actions && <div className="legal-actions no-print">{actions}</div>}
        </header>

        <div className="legal-prose">{children}</div>

        <nav className="legal-related no-print" aria-label="Outros documentos">
          <h2>Outros documentos</h2>
          <ul>
            {DOCUMENTS.filter(doc => doc.href !== current).map(doc => (
              <li key={doc.href}>
                <Link href={doc.href}>
                  {doc.label} <ArrowIcon />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </article>
  )
}
