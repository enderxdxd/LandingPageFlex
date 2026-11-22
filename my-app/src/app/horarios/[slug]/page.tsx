'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { ScheduleService } from '@/utils/scheduleService'
import type { Schedule } from '@/types/schedule'
import { getUnitBySlug, unitWhatsAppUrl, unitsData } from '@/lib/constants/units-data'
import ArrowIcon from '@/components/shared/ArrowIcon'
import { UnitWeek } from '@/components/shared/HoursBoard'
import { TodayHours, UnitStatusBadge } from '@/components/shared/UnitLive'
import PdfSheet from '@/components/schedule/PdfSheet'

type ScheduleKind = 'musculacao' | 'crossfit'
type ScheduleState = Record<ScheduleKind, Schedule | null>

const EMPTY_SCHEDULES: ScheduleState = { musculacao: null, crossfit: null }

function formatUpdated(date: Date) {
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  })
}

function LoadingState() {
  return (
    <div className="schedule-state" role="status" aria-live="polite">
      <span className="schedule-spinner" aria-hidden="true" />
      <h2>Carregando a grade</h2>
      <p>Buscando o arquivo mais recente desta unidade.</p>
    </div>
  )
}

export default function SchedulePage() {
  const params = useParams()
  const slug = typeof params?.slug === 'string' ? params.slug : ''
  const unit = getUnitBySlug(slug)

  const [schedules, setSchedules] = useState<ScheduleState>(EMPTY_SCHEDULES)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<ScheduleKind>('musculacao')

  const loadSchedules = useCallback(async () => {
    if (!unit) {
      setError('Unidade não encontrada.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    try {
      setSchedules(await ScheduleService.getAllSchedules(unit.id))
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Não foi possível carregar a grade.')
    } finally {
      setLoading(false)
    }
  }, [unit])

  useEffect(() => {
    loadSchedules()
  }, [loadSchedules])

  if (!unit) {
    return (
      <article className="schedule-page">
        <div className="schedule-state">
          <h1>Unidade não encontrada</h1>
          <p>Escolha uma das unidades disponíveis para continuar.</p>
          <Link className="btn btn-primary" href="/horarios#grades-coletivas">
            Ver unidades
          </Link>
        </div>
      </article>
    )
  }

  const showCrossfit = unit.hasCrossfit || Boolean(schedules.crossfit)
  const activeSchedule = schedules[activeTab]
  const activeLabel = activeTab === 'crossfit' ? 'CrossFit' : 'Aulas coletivas'

  return (
    <article className="schedule-page">
      <div className="schedule-page-inner">
        <Link className="back-link" href="/horarios#grades-coletivas">
          <ArrowIcon back /> Todas as grades
        </Link>

        <nav className="schedule-unit-tabs" aria-label="Escolher unidade">
          {unitsData.map(item => (
            <Link
              key={item.slug}
              href={`/horarios/${item.slug}`}
              aria-current={item.slug === unit.slug ? 'page' : undefined}
              className={item.slug === unit.slug ? 'btn btn-primary' : 'btn btn-secondary'}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        {/* O topo responde "está aberto agora?" e sai do caminho: a grade
            começa logo abaixo. O parágrafo de introdução repetia o aviso do
            rodapé ("consulte a recepção") e empurrava a grade para a segunda
            tela; o botão "Atualizar grade" refazia o que o carregamento já faz. */}
        <header className="schedule-hero">
          <h1>
            Grade de aulas <span>{unit.name}</span>
          </h1>

          <div className="schedule-hero-meta">
            <div className="schedule-hero-now">
              <UnitStatusBadge unit={unit} />
              <TodayHours unit={unit} />
            </div>
            <UnitWeek unit={unit} />
          </div>
        </header>

        {loading ? (
          <LoadingState />
        ) : error ? (
          <div className="schedule-state" role="alert">
            <h2>Não foi possível carregar a grade</h2>
            <p>{error}</p>
            <button className="btn btn-primary" type="button" onClick={loadSchedules}>
              Tentar novamente
            </button>
          </div>
        ) : (
          <>
            {showCrossfit && (
              <div className="schedule-type-tabs" role="tablist" aria-label="Tipo de grade">
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'musculacao'}
                  onClick={() => setActiveTab('musculacao')}
                >
                  Aulas coletivas
                  <small>{schedules.musculacao ? 'Disponível' : 'Não publicada'}</small>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'crossfit'}
                  onClick={() => setActiveTab('crossfit')}
                >
                  CrossFit
                  <small>{schedules.crossfit ? 'Disponível' : 'Não publicada'}</small>
                </button>
              </div>
            )}

            {activeSchedule ? (
              <section className="schedule-viewer" aria-labelledby="schedule-viewer-title">
                <div className="schedule-viewer-header">
                  <div>
                    <h2 id="schedule-viewer-title">{activeLabel}</h2>
                    <p>Atualizada em {formatUpdated(activeSchedule.updatedAt)}</p>
                  </div>
                  <div className="schedule-viewer-actions">
                    <a
                      className="btn btn-secondary"
                      href={activeSchedule.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Tela cheia
                    </a>
                    <a
                      className="btn btn-secondary"
                      href={activeSchedule.imageUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                    >
                      Baixar PDF
                    </a>
                  </div>
                </div>

                <PdfSheet
                  key={activeSchedule.imageUrl}
                  src={activeSchedule.imageUrl}
                  title={`Grade de ${activeLabel.toLowerCase()} da Flex ${unit.name}`}
                />
              </section>
            ) : (
              <section className="schedule-state">
                <h2>Grade de {activeLabel.toLowerCase()} ainda não publicada</h2>
                <p>A programação desta modalidade não está disponível no momento.</p>
                <a
                  className="btn btn-primary"
                  href={unitWhatsAppUrl(
                    unit,
                    `Olá! Gostaria de consultar a grade de ${activeLabel.toLowerCase()} da unidade ${unit.name}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Consultar no WhatsApp
                </a>
              </section>
            )}
          </>
        )}

        <section className="schedule-notice" aria-labelledby="schedule-notice-title">
          <h2 id="schedule-notice-title">Antes de ir</h2>
          <ul>
            <li>Horários podem sofrer alterações em feriados.</li>
            <li>
              Vagas e mudanças do dia: fale com a recepção pelo{' '}
              <a href={unitWhatsAppUrl(unit)} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>{' '}
              ou pelo telefone <a href={`tel:+55${unit.phone.replace(/\D/g, '')}`}>{unit.phone}</a>.
            </li>
            <li>A programação exibida é a versão mais recente cadastrada pela unidade.</li>
          </ul>
        </section>
      </div>
    </article>
  )
}
