import type { Metadata } from 'next'
import Link from 'next/link'
import LegalPage from '@/components/legal/LegalPage'
import { CONTACT_WHATSAPP_URL } from '@/lib/constants/contact'

export const metadata: Metadata = {
  title: 'Termos de Uso',
  description: 'Regras e condições de uso do site e dos serviços da Flex Fitness Center.',
}

const lastUpdated = '15 de Dezembro de 2024'

const sections = [
  {
    id: "aceitacao",
    title: "1. Aceitação dos Termos",
    content: `Ao acessar e utilizar o site da Flex Fitness Center (flexfitness.com.br), você concorda em cumprir 
    e estar sujeito aos seguintes termos e condições de uso. Se você não concordar com qualquer parte destes 
    termos, não deve utilizar nosso website ou serviços.`
  },
  {
    id: "servicos",
    title: "2. Descrição dos Serviços",
    content: `A Flex Fitness Center oferece serviços de academia, personal training, aulas coletivas, CrossFit, 
    natação e outros serviços relacionados à atividade física e bem-estar. Nosso website fornece informações 
    sobre nossos serviços, unidades, horários e permite o agendamento de visitas e contato com nossa equipe.`
  },
  {
    id: "cadastro",
    title: "3. Cadastro e Conta de Usuário",
    content: `Para acessar determinados serviços, você pode precisar criar uma conta. Você é responsável por 
    manter a confidencialidade de suas informações de login e por todas as atividades que ocorrem em sua conta. 
    Você concorda em notificar-nos imediatamente sobre qualquer uso não autorizado de sua conta.`
  },
  {
    id: "uso-permitido",
    title: "4. Uso Permitido",
    content: `Você concorda em usar nosso website apenas para fins legítimos e de acordo com estes Termos. 
    Você não deve usar o site de forma que possa danificar, desabilitar, sobrecarregar ou prejudicar o site 
    ou interferir no uso e aproveitamento do site por qualquer outra parte.`
  },
  {
    id: "propriedade-intelectual",
    title: "5. Propriedade Intelectual",
    content: `Todo o conteúdo presente no site, incluindo mas não limitado a textos, gráficos, logos, imagens, 
    áudios, vídeos e software, é propriedade da Flex Fitness Center ou de seus licenciadores e está protegido 
    por leis de direitos autorais e outras leis de propriedade intelectual.`
  },
  {
    id: "responsabilidades",
    title: "6. Limitação de Responsabilidade",
    content: `A Flex Fitness Center não será responsável por quaisquer danos diretos, indiretos, incidentais, 
    especiais ou consequentes decorrentes do uso ou incapacidade de uso do website, mesmo que tenhamos sido 
    avisados da possibilidade de tais danos.`
  }
]

const contractTerms = [
  {
    title: "Contratos de Serviços",
    items: [
      "Planos mensais, trimestrais, semestrais e anuais disponíveis",
      "Renovação automática conforme escolha do cliente",
      "Política de cancelamento de acordo com o Código de Defesa do Consumidor",
      "Direito de arrependimento de 7 dias para novos contratos"
    ]
  },
  {
    title: "Pagamentos e Reembolsos",
    items: [
      "Pagamentos processados através de meios seguros",
      "Reembolsos conforme política específica de cada modalidade",
      "Multas por rescisão antecipada conforme contrato",
      "Parcelamentos disponíveis para determinados planos"
    ]
  },
  {
    title: "Uso das Instalações",
    items: [
      "Respeito às regras internas de cada unidade",
      "Uso adequado dos equipamentos e instalações",
      "Cumprimento dos horários de funcionamento",
      "Apresentação de documento de identificação quando solicitado"
    ]
  }
]

export default function TermsOfUsePage() {
  return (
    <LegalPage
      title="Termos de Uso"
      current="/termos-uso"
      lead="Flex Fitness Center - Academia Premium"
      updated={lastUpdated}
    >
      <section>
        <h2>Bem-vindo aos Nossos Termos</h2>
        <p className="legal-sub">Leia atentamente antes de utilizar nossos serviços</p>
        <p>
          Estes Termos de Uso estabelecem as regras e condições para a utilização do website
          e serviços da <strong>Flex Fitness Center</strong>, pessoa jurídica de direito privado, com sede em Goiânia/GO.
        </p>
        <p>
          Ao acessar nosso website ou utilizar nossos serviços, você declara ter lido,
          compreendido e concordado com todos os termos aqui apresentados.
        </p>
      </section>

      {sections.map(section => (
        <section key={section.id} id={section.id}>
          <h2>{section.title}</h2>
          <p>{section.content}</p>
        </section>
      ))}

      <section>
        <h2>Condições Contratuais</h2>
        <p className="legal-sub">Termos específicos para nossos serviços de academia</p>
        {contractTerms.map(term => (
          <div key={term.title}>
            <h3>{term.title}</h3>
            <ul>
              {term.items.map(item => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h2>7. Disposições Gerais</h2>
        <h3>Modificações</h3>
        <p>
          Reservamo-nos o direito de modificar estes termos a qualquer momento.
          As alterações entrarão em vigor imediatamente após a publicação no website.
        </p>
        <h3>Lei Aplicável</h3>
        <p>
          Estes termos são regidos pelas leis da República Federativa do Brasil.
          Qualquer disputa será resolvida nos tribunais competentes de Goiânia/GO.
        </p>
        <h3>Contato</h3>
        <p>
          Para dúvidas sobre estes termos, entre em contato através dos canais
          disponíveis em nosso website ou visite uma de nossas unidades.
        </p>
      </section>

      {/* os dois botões daqui não tinham ação nenhuma: viraram links */}
      <aside className="legal-callout no-print" aria-labelledby="termos-duvidas">
        <h2 id="termos-duvidas">Dúvidas sobre os Termos?</h2>
        <p>Nossa equipe está pronta para esclarecer qualquer questão</p>
        <div className="legal-actions">
          <a className="btn btn-primary" href={CONTACT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            Falar no WhatsApp
          </a>
          <Link className="btn btn-secondary" href="/#unidades">
            Visitar Unidade
          </Link>
        </div>
      </aside>
    </LegalPage>
  )
}
