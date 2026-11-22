'use client'

/**
 * Banner de consentimento — folha escura no pé da tela.
 *
 * Grava a escolha por `saveConsent`, que avisa quem carrega Analytics e Pixel
 * na hora (ver `useCookieManager`). As animações de entrada são CSS
 * (`ck-overlay`/`ck-sheet`) e param com "reduzir movimento"; o framer-motion
 * que este componente puxava ia para TODAS as páginas do site.
 */

import { useState, useEffect } from 'react'
import { HiX } from 'react-icons/hi'
import {
  CONSENT_REOPEN,
  readConsent,
  saveConsent,
  type CookiePreferences,
} from '@/hooks/useCookieManager'

interface CookieCategory {
  id: keyof CookiePreferences
  name: string
  description: string
  required: boolean
  cookies: Array<{
    name: string
    purpose: string
    duration: string
    provider: string
  }>
}

const cookieCategories: CookieCategory[] = [
  {
    id: 'necessary',
    name: 'Cookies Essenciais',
    description: 'Necessários para o funcionamento básico do site. Não podem ser desabilitados.',
    required: true,
    cookies: [
      {
        name: 'session_id',
        purpose: 'Identificação da sessão do usuário',
        duration: 'Sessão',
        provider: 'Flex Fitness'
      },
      {
        name: 'cookie_consent',
        purpose: 'Armazena preferências de cookies',
        duration: '1 ano',
        provider: 'Flex Fitness'
      },
      {
        name: 'csrf_token',
        purpose: 'Proteção contra ataques CSRF',
        duration: 'Sessão',
        provider: 'Flex Fitness'
      }
    ]
  },
  {
    id: 'analytics',
    name: 'Cookies de Análise',
    description: 'Nos ajudam a entender como você interage com nosso site.',
    required: false,
    cookies: [
      {
        name: '_ga',
        purpose: 'Distingue usuários únicos',
        duration: '2 anos',
        provider: 'Google Analytics'
      },
      {
        name: '_ga_*',
        purpose: 'Mantém estado da sessão',
        duration: '2 anos',
        provider: 'Google Analytics'
      },
      {
        name: 'hotjar_*',
        purpose: 'Análise de comportamento do usuário',
        duration: '1 ano',
        provider: 'Hotjar'
      }
    ]
  },
  {
    id: 'marketing',
    name: 'Cookies de Marketing',
    description: 'Utilizados para personalizar anúncios e medir sua eficácia.',
    required: false,
    cookies: [
      {
        name: '_fbp',
        purpose: 'Pixel de conversão do Facebook',
        duration: '90 dias',
        provider: 'Meta (Facebook)'
      },
      {
        name: 'ads_*',
        purpose: 'Personalização de anúncios',
        duration: '1 ano',
        provider: 'Google Ads'
      },
      {
        name: 'utm_*',
        purpose: 'Rastreamento de campanhas',
        duration: '6 meses',
        provider: 'Flex Fitness'
      }
    ]
  },
  {
    id: 'functional',
    name: 'Cookies Funcionais',
    description: 'Permitem funcionalidades aprimoradas e personalização.',
    required: false,
    cookies: [
      {
        name: 'user_preferences',
        purpose: 'Preferências do usuário (tema, idioma)',
        duration: '1 ano',
        provider: 'Flex Fitness'
      },
      {
        name: 'chat_*',
        purpose: 'Chat de atendimento',
        duration: '30 dias',
        provider: 'Zendesk'
      }
    ]
  }
]

export default function CookieBanner() {
  const [isVisible, setIsVisible] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const [preferences, setPreferences] = useState<CookiePreferences>({
    necessary: true,
    analytics: false,
    marketing: false,
    functional: false
  })

  useEffect(() => {
    // sem escolha gravada, o banner aparece depois que a página assentou
    let timer: ReturnType<typeof setTimeout> | undefined
    if (!readConsent()) timer = setTimeout(() => setIsVisible(true), 2000)

    // "Alterar preferências de cookies" reabre direto na escolha detalhada —
    // antes só reaparecia depois de recarregar a página
    const reopen = () => {
      setPreferences(readConsent() ?? { necessary: true, analytics: false, marketing: false, functional: false })
      setShowDetails(true)
      setIsVisible(true)
    }
    window.addEventListener(CONSENT_REOPEN, reopen)
    return () => {
      if (timer) clearTimeout(timer)
      window.removeEventListener(CONSENT_REOPEN, reopen)
    }
  }, [])

  const close = (prefs: CookiePreferences) => {
    saveConsent(prefs)
    setIsVisible(false)
    setShowDetails(false)
  }

  const handleAcceptAll = () =>
    close({ necessary: true, analytics: true, marketing: true, functional: true })
  const handleRejectAll = () =>
    close({ necessary: true, analytics: false, marketing: false, functional: false })
  const handleAcceptSelected = () => close(preferences)

  const togglePreference = (category: keyof CookiePreferences) => {
    if (category === 'necessary') return // Não pode ser desabilitado
    setPreferences(prev => ({ ...prev, [category]: !prev[category] }))
  }

  if (!isVisible) return null

  return (
    <div className="ck-overlay">
      <div
        className={`ck-sheet ${showDetails ? 'ck-sheet-full' : ''}`}
        role="dialog"
        aria-modal="false"
        aria-labelledby="ck-title"
      >
        {/* O cabeçalho tinha um ícone de biscoito girando em loop infinito,
            que nenhuma pessoa precisa ver e que `prefers-reduced-motion`
            não desligava. O título basta. */}
        <div className="ck-head">
          <h2 id="ck-title" className="ck-title">
            {showDetails ? 'Escolha o que permitir' : 'Cookies neste site'}
          </h2>
          <button
            type="button"
            onClick={handleRejectAll}
            aria-label="Recusar cookies opcionais e fechar"
            className="ck-close"
          >
            <HiX aria-hidden="true" />
          </button>
        </div>

        <div className="ck-scroll">
          {!showDetails ? (
            /* A versão anterior ocupava ~80% da primeira tela no celular:
               quatro parágrafos de prosa jurídica e dois cartões de
               "Proteção de Dados"/"Controle Total" empurravam a decisão
               para baixo da dobra. Como 98% do acesso é por celular, o
               primeiro contato de quase todo visitante com a marca era
               esta parede. Agora: duas frases e as três saídas. */
            <div className="ck-body">
              <p className="ck-text">
                Usamos cookies para entender como o site é usado e para medir
                nossas campanhas. Os necessários para o site funcionar são
                sempre ativos; os demais só com o seu aceite.
              </p>
              <button type="button" onClick={() => setShowDetails(true)} className="ck-link">
                Escolher o que permitir
              </button>
            </div>
          ) : (
            /* A vista detalhada era branca, com um ícone colorido por
               categoria e um botão "i" sem nome para o leitor de tela. Agora
               segue a folha escura; cada chave tem nome (o da categoria) e a
               lista de cookies abre por <details>, que já é acessível. */
            <div className="ck-body">
              <button type="button" onClick={() => setShowDetails(false)} className="ck-link ck-back">
                Voltar
              </button>
              <p className="ck-text">
                Escolha quais tipos de cookies você deseja permitir em nosso site.
              </p>

              <ul className="ck-categories">
                {cookieCategories.map(category => {
                  const nameId = `ck-${category.id}-nome`
                  const descId = `ck-${category.id}-desc`
                  return (
                    <li key={category.id} className="ck-category">
                      <div className="ck-category-row">
                        <div>
                          <p id={nameId} className="ck-category-name">
                            {category.name}
                            {category.required && <span className="ck-required">Obrigatório</span>}
                          </p>
                          <p id={descId} className="ck-category-desc">
                            {category.description}
                          </p>
                        </div>
                        <label className="ck-switch">
                          <input
                            type="checkbox"
                            role="switch"
                            checked={preferences[category.id]}
                            onChange={() => togglePreference(category.id)}
                            disabled={category.required}
                            aria-labelledby={nameId}
                            aria-describedby={descId}
                          />
                          <span aria-hidden="true" />
                        </label>
                      </div>

                      <details className="ck-details">
                        <summary>Ver cookies desta categoria</summary>
                        <ul>
                          {category.cookies.map(cookie => (
                            <li key={cookie.name}>
                              <code>{cookie.name}</code>
                              <span>{cookie.purpose}</span>
                              <span>
                                {cookie.duration} · {cookie.provider}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    </li>
                  )
                })}
              </ul>
            </div>
          )}
        </div>

        {/* Aceitar e recusar com o MESMO peso visual. Antes, "Aceitar Todos"
            era um gradiente saturado com brilho animado e "Rejeitar Todos"
            um contorno apagado — desenho que empurra o consentimento, o
            oposto do que a LGPD pede de uma escolha livre. */}
        <div className="ck-foot">
          <div className="ck-actions">
            <button type="button" onClick={handleRejectAll} className="ck-btn">
              Recusar opcionais
            </button>

            {showDetails && (
              <button type="button" onClick={handleAcceptSelected} className="ck-btn">
                Salvar escolha
              </button>
            )}

            <button type="button" onClick={handleAcceptAll} className="ck-btn ck-btn-accent">
              Aceitar todos
            </button>
          </div>

          <nav className="ck-links" aria-label="Documentos">
            <a href="/privacy-policy">Política de Privacidade</a>
            <a href="/termos-uso">Termos de Uso</a>
            <a href="/politica-cookies">Política de Cookies</a>
          </nav>
        </div>
      </div>
    </div>
  )
}
