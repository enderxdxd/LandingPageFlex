/**
 * /horarios — funcionamento das quatro unidades + atalho para as grades.
 *
 * A página listava os sete dias de cada unidade, um embaixo do outro: 28
 * linhas, das quais 20 repetidas (segunda a sexta são iguais em todas). Eram
 * 4,5 telas no celular para uma informação que cabe em uma. Agora é o mesmo
 * quadro da home — semana em três colunas, hoje marcado, estado ao vivo.
 */

import Link from 'next/link'
import ArrowIcon from '@/components/shared/ArrowIcon'
import HoursBoard from '@/components/shared/HoursBoard'
import ScheduleQuickAccess from '@/components/schedule/ScheduleQuickAccess'

export const metadata = {
  title: 'Horários de funcionamento — Flex Fitness Center',
  description:
    'Horário de funcionamento das unidades Flex Alphaville, Buena Vista, Marista e Palmas, com a grade de aulas coletivas de cada uma.',
}

export default function CompleteHoursPage() {
  return (
    <article style={{ padding: 'calc(66px + clamp(28px,5vw,72px)) var(--edge) var(--band)' }}>
      <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto' }}>
        <Link className="back-link" href="/">
          <ArrowIcon back /> Página inicial
        </Link>

        <h1 className="page-title">Horários</h1>
        <p className="page-lead">
          Funcionamento das quatro unidades, no horário de Brasília. A grade de aulas coletivas é
          própria de cada unidade.
        </p>

        <HoursBoard unitLink heading="h2" />

        <p className="section-note" style={{ marginBottom: 'clamp(40px,6vw,72px)' }}>
          A coluna em destaque é a de hoje. Em feriados o funcionamento pode ser reduzido —
          confirme no WhatsApp da unidade.
        </p>

        <ScheduleQuickAccess />
      </div>
    </article>
  )
}
