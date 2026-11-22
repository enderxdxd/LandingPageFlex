'use client'

/**
 * O quadro de horários — a semana inteira de cada unidade num relance.
 *
 * Antes cada unidade era um painel com três linhas empilhadas (1,7 tela no
 * celular) e a página /horarios listava os sete dias, embora segunda a sexta
 * sejam idênticos em todas. Aqui a semana vira três colunas, a de HOJE vem
 * marcada, e as quatro unidades cabem em uma tela.
 *
 * Tudo sai de `units-data`: nenhum horário é escrito neste arquivo.
 */

import Link from 'next/link'
import { Unit, unitsData } from '@/lib/constants/units-data'
import ArrowIcon from '@/components/shared/ArrowIcon'
import { DayGroup, UnitStatusBadge, useTodayGroup } from '@/components/shared/UnitLive'

const GROUPS: { key: DayGroup; label: string }[] = [
  { key: 'weekdays', label: 'Seg – Sex' },
  { key: 'saturday', label: 'Sábado' },
  { key: 'sunday', label: 'Domingo' },
]

/** "04:30 - 23:00" → abertura e fechamento, para empilhar sem quebrar no meio. */
const split = (range: string) => range.split(/\s*[-–—]\s*/)

/** As três colunas da semana de uma unidade, com a de hoje marcada. */
export function WeekColumns({ unit, today }: { unit: Unit; today: DayGroup | null }) {
  return (
    <dl className="hours-week">
      {GROUPS.map(group => {
        const [opens, closes] = split(unit.hours[group.key])
        return (
          <div key={group.key} data-today={today === group.key || undefined}>
            <dt>
              {group.label}
              {today === group.key && <span className="hours-today-tag">hoje</span>}
            </dt>
            <dd>
              {opens} <span aria-hidden="true">–</span>
              <span className="sr-only"> às </span> {closes}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

/** A semana de uma unidade só — a página da unidade é componente de servidor. */
export function UnitWeek({ unit }: { unit: Unit }) {
  const today = useTodayGroup()
  return <WeekColumns unit={unit} today={today} />
}

export default function HoursBoard({
  unitLink = false,
  heading: Heading = 'h3',
}: {
  unitLink?: boolean
  /** h2 quando o quadro vem logo abaixo do h1 da página, h3 dentro de uma seção */
  heading?: 'h2' | 'h3'
}) {
  const today = useTodayGroup()

  return (
    <ul className="hours-board">
      {unitsData.map(unit => (
        <li key={unit.slug} className="hours-row">
          <div className="hours-row-head">
            <Heading className="hours-row-name">{unit.name}</Heading>
            <UnitStatusBadge unit={unit} />
          </div>

          <WeekColumns unit={unit} today={today} />

          <div className="hours-row-links">
            <Link href={`/horarios/${unit.slug}`}>
              Grade de aulas <ArrowIcon />
            </Link>
            {unitLink && (
              <Link href={`/unidades/${unit.slug}`}>
                Ver unidade <ArrowIcon />
              </Link>
            )}
          </div>
        </li>
      ))}
    </ul>
  )
}
