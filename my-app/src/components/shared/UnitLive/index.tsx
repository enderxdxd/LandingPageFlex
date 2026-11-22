'use client'

/**
 * Estado ao vivo de uma unidade, em dois formatos.
 *
 * Quem abre o site para saber "está aberto agora?" não deveria ter de comparar
 * o relógio com uma tabela. O selo responde direto, e a linha de hoje dá a
 * janela do dia sem a pessoa procurar em qual dos três grupos ela está.
 *
 * Os dois ficam num traço até o primeiro efeito: o servidor roda em UTC, e
 * imprimir o estado no HTML dele geraria mismatch de hidratação toda vez que
 * os dois lados caíssem em lados opostos da hora de abrir.
 */

import { useEffect, useState } from 'react'
import type { Unit } from '@/lib/constants/units-data'
import { useUnitStatus } from '@/hooks/useLiveStatus'
import { todayIndex } from '@/lib/units/hours'

export type DayGroup = 'weekdays' | 'saturday' | 'sunday'

/** Em qual dos três grupos de horário o dia de hoje cai (Brasília). */
export function useTodayGroup(): DayGroup | null {
  const [group, setGroup] = useState<DayGroup | null>(null)

  useEffect(() => {
    const day = todayIndex()
    setGroup(day === 0 ? 'sunday' : day === 6 ? 'saturday' : 'weekdays')
  }, [])

  return group
}

export function UnitStatusBadge({ unit, solid = false }: { unit: Unit; solid?: boolean }) {
  const status = useUnitStatus(unit)

  return (
    <span
      className="unit-badge"
      data-open={status ? String(status.open) : undefined}
      data-solid={solid || undefined}
    >
      <span className="unit-badge-dot" aria-hidden="true" />
      {!status ? '—' : status.open ? `Aberto até ${status.closesAt}` : `Abre ${status.opensAt}`}
    </span>
  )
}

/** "Hoje 04:30 – 23:00" — a janela do dia, sem a pessoa calcular. */
export function TodayHours({ unit }: { unit: Unit }) {
  const status = useUnitStatus(unit)

  return (
    <span className="unit-today">
      <span className="unit-today-label">Hoje</span>
      <span className="unit-today-range">
        {status ? `${status.opensAt} – ${status.closesAt}` : '—'}
      </span>
    </span>
  )
}
