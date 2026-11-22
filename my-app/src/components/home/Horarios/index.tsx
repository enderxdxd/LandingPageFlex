/**
 * Horários — a semana das quatro unidades num quadro só.
 *
 * É a segunda seção da home, logo depois das unidades: quem entra para saber
 * "que horas abre hoje?" encontra a resposta sem atravessar a página. O quadro
 * marca a coluna de hoje e diz, por unidade, se está aberta agora.
 *
 * O botão "Funcionamento semanal" saiu: ele levava a uma página que repetia
 * exatamente o que este quadro já mostra inteiro. Ficou o que acrescenta — a
 * grade de aulas, que é por unidade e vive nos PDFs do Firebase.
 */

import Link from 'next/link'
import HoursBoard from '@/components/shared/HoursBoard'

export default function Horarios() {
  return (
    <section id="horarios" className="section-seam" style={{ padding: 'var(--band) var(--edge)' }}>
      <div style={{ maxWidth: 'var(--content-max)', margin: '0 auto' }}>
        <div className="section-head">
          <h2 className="h-section">Quando a porta abre</h2>
          <Link className="btn btn-secondary" href="/horarios#grades-coletivas">
            Grades de aulas
          </Link>
        </div>

        <HoursBoard />

        <p className="section-note">
          A coluna em destaque é a de hoje, no horário de Brasília. Em feriados o funcionamento
          pode ser reduzido — confirme no WhatsApp da unidade.
        </p>
      </div>
    </section>
  )
}
