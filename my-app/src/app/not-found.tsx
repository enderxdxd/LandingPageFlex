import type { Metadata } from 'next'
import Link from 'next/link'
import ArrowIcon from '@/components/shared/ArrowIcon'

export const metadata: Metadata = {
  title: 'Página não encontrada',
}

/**
 * 404 no tema do site. Sem ela o Next mostrava a página padrão dentro do
 * layout antigo (menu e rodapé do site anterior). Oferece os três destinos que
 * respondem a quase tudo o que se procura aqui.
 */
export default function NotFound() {
  return (
    <article className="legal-page">
      <div className="legal-inner">
        <h1 className="page-title">Página não encontrada</h1>
        <p className="page-lead">
          O endereço pode ter mudado. Estes são os caminhos mais procurados:
        </p>
        <ul className="not-found-links">
          <li>
            <Link href="/#unidades">
              Unidades e endereços <ArrowIcon />
            </Link>
          </li>
          <li>
            <Link href="/horarios">
              Horários de funcionamento <ArrowIcon />
            </Link>
          </li>
          <li>
            <Link href="/horarios#grades-coletivas">
              Grade de aulas <ArrowIcon />
            </Link>
          </li>
        </ul>
      </div>
    </article>
  )
}
