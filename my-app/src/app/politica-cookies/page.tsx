import type { Metadata } from 'next'
import LegalPage from '@/components/legal/LegalPage'
import CookieSettingsButton from '@/components/CookieSettingsButton'
import ArrowIcon from '@/components/shared/ArrowIcon'
import CookieStatus from '@/components/legal/CookieStatus'
import { CONTACT_WHATSAPP_URL } from '@/lib/constants/contact'

export const metadata: Metadata = {
  title: 'Política de Cookies',
  description: 'Quais cookies o site da Flex Fitness Center usa, para quê e como alterar suas preferências.',
}

const lastUpdated = '15 de Dezembro de 2024'

const cookieCategories = [
  {
    id: "necessary",
    name: "Cookies Essenciais",
    description: "Estes cookies são necessários para o funcionamento básico do website e não podem ser desabilitados.",
    purpose: "Garantir funcionalidades básicas e segurança",
    examples: [
      {
        name: "session_id",
        purpose: "Identificação da sessão do usuário",
        duration: "Sessão do navegador",
        provider: "Flex Fitness"
      },
      {
        name: "cookie_consent",
        purpose: "Armazenar suas preferências de cookies",
        duration: "1 ano",
        provider: "Flex Fitness"
      },
      {
        name: "csrf_token",
        purpose: "Proteção contra ataques de segurança",
        duration: "Sessão do navegador",
        provider: "Flex Fitness"
      }
    ]
  },
  {
    id: "analytics",
    name: "Cookies de Análise",
    description: "Estes cookies nos ajudam a entender como os visitantes interagem com nosso website, coletando e relatando informações anonimamente.",
    purpose: "Melhorar a experiência do usuário e performance do site",
    examples: [
      {
        name: "_ga",
        purpose: "Distinguir usuários únicos",
        duration: "2 anos",
        provider: "Google Analytics"
      },
      {
        name: "_ga_*",
        purpose: "Manter estado da sessão",
        duration: "2 anos",
        provider: "Google Analytics"
      },
      {
        name: "_hjid",
        purpose: "Identificação única do usuário no Hotjar",
        duration: "1 ano",
        provider: "Hotjar"
      },
      {
        name: "_hjIncludedInSessionSample",
        purpose: "Determinar se o usuário está incluído na amostra de dados",
        duration: "30 minutos",
        provider: "Hotjar"
      }
    ]
  },
  {
    id: "marketing",
    name: "Cookies de Marketing",
    description: "Estes cookies são utilizados para exibir anúncios relevantes para você e seus interesses. Também são usados para limitar o número de vezes que você vê um anúncio.",
    purpose: "Personalizar anúncios e medir eficácia de campanhas",
    examples: [
      {
        name: "_fbp",
        purpose: "Pixel de conversão do Facebook",
        duration: "3 meses",
        provider: "Meta (Facebook)"
      },
      {
        name: "ads_*",
        purpose: "Personalização de anúncios do Google",
        duration: "1 ano",
        provider: "Google Ads"
      },
      {
        name: "utm_*",
        purpose: "Rastreamento de origem de tráfego e campanhas",
        duration: "6 meses",
        provider: "Flex Fitness"
      }
    ]
  },
  {
    id: "functional",
    name: "Cookies Funcionais",
    description: "Estes cookies permitem que o website forneça funcionalidades e personalização aprimoradas, como chat ao vivo e preferências de idioma.",
    purpose: "Melhorar funcionalidades e personalização",
    examples: [
      {
        name: "user_preferences",
        purpose: "Armazenar preferências do usuário (tema, idioma)",
        duration: "1 ano",
        provider: "Flex Fitness"
      },
      {
        name: "__zlcmid",
        purpose: "Chat de atendimento ao cliente",
        duration: "1 ano",
        provider: "Zendesk"
      },
      {
        name: "ZD-*",
        purpose: "Funcionalidades do sistema de suporte",
        duration: "Varia",
        provider: "Zendesk"
      }
    ]
  }
]

export default function CookiePolicyPage() {
  return (
    <LegalPage
      title="Política de Cookies"
      current="/politica-cookies"
      lead="Como utilizamos cookies para melhorar sua experiência"
      updated={lastUpdated}
    >
      <section>
        <h2>O que são Cookies?</h2>
        <p className="legal-sub">Tecnologia que melhora sua experiência online</p>
        <p>
          Cookies são pequenos arquivos de texto que são colocados no seu dispositivo quando você
          visita nosso website. Eles são amplamente utilizados para fazer com que os websites
          funcionem de forma mais eficiente, bem como para fornecer informações aos proprietários do site.
        </p>
        <p>
          Na <strong>Flex Fitness Center</strong>, utilizamos cookies para melhorar sua experiência
          de navegação, personalizar conteúdo, analisar o tráfego do site e entender de onde nossos
          visitantes vêm.
        </p>
        <div className="legal-callout">
          <h3>Seu Controle</h3>
          <p>
            Você tem controle total sobre quais cookies aceitar. Pode alterar suas preferências
            a qualquer momento através do botão de configurações de cookies em nosso site.
          </p>
        </div>
      </section>

      {cookieCategories.map(category => (
        <section key={category.id} id={category.id}>
          <div className="cookie-head">
            <h2>{category.name}</h2>
            <CookieStatus category={category.id} />
          </div>
          <p>{category.description}</p>
          <p>
            <strong>Finalidade:</strong> {category.purpose}
          </p>

          <h3>Cookies Utilizados</h3>
          <ul className="cookie-list">
            {category.examples.map(cookie => (
              <li key={cookie.name}>
                <code>{cookie.name}</code>
                <dl>
                  <div>
                    <dt>Finalidade</dt>
                    <dd>{cookie.purpose}</dd>
                  </div>
                  <div>
                    <dt>Duração</dt>
                    <dd>{cookie.duration}</dd>
                  </div>
                  <div>
                    <dt>Provedor</dt>
                    <dd>{cookie.provider}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section>
        <h2>Gerencie Seus Cookies</h2>
        <p className="legal-sub">Você tem controle total sobre suas preferências de cookies</p>

        <h3>Configurar Cookies</h3>
        <p>Personalize quais tipos de cookies você deseja aceitar em nosso website.</p>
        <div className="legal-actions no-print">
          <CookieSettingsButton />
        </div>

        <h3>Configurações do Navegador</h3>
        <p>Você também pode gerenciar cookies diretamente nas configurações do seu navegador.</p>
        <ul>
          <li>Chrome: Configurações → Privacidade</li>
          <li>Firefox: Preferências → Privacidade</li>
          <li>Safari: Preferências → Privacidade</li>
        </ul>
      </section>

      <section>
        <h2>Serviços de Terceiros</h2>

        <h3>Google Analytics</h3>
        <p>
          Utilizamos o Google Analytics para analisar o uso do nosso website.
          As informações coletadas são usadas para melhorar nossos serviços.
        </p>
        <p>
          <a className="legal-out" href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            Ver Política do Google <ArrowIcon />
          </a>
        </p>

        <h3>Facebook Pixel</h3>
        <p>
          O Facebook Pixel nos ajuda a medir a eficácia de nossas campanhas
          publicitárias e personalizar anúncios.
        </p>
        <p>
          <a className="legal-out" href="https://www.facebook.com/privacy/policy" target="_blank" rel="noopener noreferrer">
            Ver Política do Facebook <ArrowIcon />
          </a>
        </p>
      </section>

      <section>
        <h2>Base Legal e Seus Direitos</h2>

        <h3>Lei Geral de Proteção de Dados (LGPD)</h3>
        <p>
          Esta política está em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).
          Processamos seus dados com base no consentimento para cookies não essenciais.
        </p>

        <h3>Seus Direitos</h3>
        <ul>
          <li>Aceitar ou recusar cookies não essenciais</li>
          <li>Alterar suas preferências a qualquer momento</li>
          <li>Solicitar informações sobre dados coletados</li>
          <li>Excluir cookies do seu navegador</li>
        </ul>

        <h3>Atualizações</h3>
        <p>
          Esta política pode ser atualizada periodicamente. Recomendamos que você
          a revise regularmente para estar ciente de quaisquer alterações.
        </p>
      </section>

      {/* "Falar no WhatsApp" e "Enviar E-mail" eram botões sem ação: viraram links */}
      <aside className="legal-callout no-print" aria-labelledby="cookies-duvidas">
        <h2 id="cookies-duvidas">Dúvidas sobre Cookies?</h2>
        <p>Nossa equipe está pronta para esclarecer qualquer questão sobre nossa política de cookies</p>
        <div className="legal-actions">
          <a className="btn btn-primary" href={CONTACT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
            Falar no WhatsApp
          </a>
          <a className="btn btn-secondary" href="mailto:contato@flexacademia.com.br">
            Enviar E-mail
          </a>
        </div>
      </aside>
    </LegalPage>
  )
}
