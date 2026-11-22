import Image from 'next/image'
import Link from 'next/link'
import { Unit, unitMapUrl, unitWhatsAppUrl, unitsData } from '@/lib/constants/units-data'
import UnitClasses from '@/components/units/UnitClasses'
import UnitExtendedGallery from '@/components/units/UnitExtendedGallery'
import { UnitWeek } from '@/components/shared/HoursBoard'
import { TodayHours, UnitStatusBadge } from '@/components/shared/UnitLive'

interface UnitPageClientProps {
  unit: Unit
}

const detailCell = (label: string, value: string) => (
  <div
    style={{
      padding: '16px clamp(16px,2vw,28px)',
      minWidth: 0,
      background: 'var(--color-bg)',
    }}
  >
    <p className="label-sm">{label}</p>
    <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45 }}>{value}</p>
  </div>
)

export default function UnitPageClient({ unit }: UnitPageClientProps) {
  return (
    <article style={{ paddingTop: 66 }}>
      {/* ── Topo: o que a pessoa veio saber, antes de qualquer rolagem ────────
          Antes: voltar → abas → cidade → nome → foto → fatos, e o horário só na
          terceira tela. Agora a foto carrega o nome, e logo abaixo vêm o estado
          ao vivo, o horário de hoje e as três ações. */}
      <section className="unit-top">
        <div className="unit-top-inner">
          <nav aria-label="Escolher unidade" className="unit-tabs">
            {unitsData.map(item => (
              <Link
                key={item.slug}
                href={`/unidades/${item.slug}`}
                aria-current={item.slug === unit.slug ? 'page' : undefined}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="unit-hero-photo">
            <Image
              src={unit.wideImage}
              alt={`Vista da unidade Flex ${unit.name}`}
              fill
              priority
              sizes="100vw"
              style={{ objectFit: 'cover' }}
            />
            <div className="unit-hero-scrim" aria-hidden="true" />
            <div className="unit-hero-caption">
              <p>{unit.city}</p>
              <h1>{unit.name}</h1>
            </div>
          </div>

          <div className="unit-now">
            <div className="unit-now-state">
              <UnitStatusBadge unit={unit} />
              <TodayHours unit={unit} />
            </div>
            <div className="unit-now-actions">
              <Link className="btn btn-primary" href={`/horarios/${unit.slug}`}>
                Grade de aulas
              </Link>
              <a
                className="btn btn-secondary"
                href={unitWhatsAppUrl(unit)}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp
              </a>
              <a
                className="btn btn-secondary"
                href={unitMapUrl(unit)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Como chegar
              </a>
            </div>
          </div>

          <div
            className="unit-facts"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: 1,
              overflow: 'hidden',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-divider)',
            }}
          >
            {detailCell('Área', unit.area)}
            {detailCell('Estacionamento', unit.parking)}
            {detailCell('Referência', unit.landmark)}
            {detailCell('Telefone', unit.phone)}
          </div>
        </div>
      </section>

      <section className="section-seam" style={{ padding: 'var(--band) var(--edge)' }}>
        <div
          style={{
            maxWidth: 'var(--content-max)',
            margin: '0 auto',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%,260px),1fr))',
            gap: 'clamp(28px,4vw,64px)',
          }}
        >
          {/* horário e endereço primeiro: é o que se consulta. A estrutura vem
              depois, em etiquetas, porque é o que se lê uma vez só. */}
          <div>
            <p className="label-sm">Horário de funcionamento</p>
            <UnitWeek unit={unit} />

            <p className="label-sm" style={{ marginTop: 28 }}>
              Endereço
            </p>
            <p style={{ margin: '0 0 8px', lineHeight: 1.6 }}>{unit.addressShort}</p>
            <p
              style={{
                margin: 0,
                fontSize: 14,
                color: 'color-mix(in srgb, var(--color-text) 60%, transparent)',
              }}
            >
              {[unit.landmark, `${unit.parking} gratuitas`].filter(Boolean).join(' · ')}
            </p>
          </div>

          <div>
            <p className="label-sm">Estrutura e serviços</p>
            <ul className="feature-chips">
              {unit.features.map(feature => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>

            {!!unit.specialFeatures?.length && (
              <>
                <p className="label-sm" style={{ marginTop: 28 }}>
                  Informações da unidade
                </p>
                <ul className="feature-chips">
                  {unit.specialFeatures.map(feature => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </section>

      <UnitClasses unit={unit} />
      <UnitExtendedGallery unit={unit} />
    </article>
  )
}
