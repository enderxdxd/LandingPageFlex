// src/hooks/useCookieManager.ts
'use client'

/**
 * Consentimento de cookies: o que está gravado, e o que carregar por causa disso.
 *
 * Google Analytics e Meta Pixel só entram depois do aceite. O gravador da
 * escolha (o banner) e quem carrega os scripts (este hook, montado em todas as
 * páginas pelo `RDStationScript` do layout) eram dois estados separados que
 * não se falavam: o banner gravava no localStorage e ninguém ficava sabendo.
 * O Pixel só carregava na PRÓXIMA página aberta do zero — e como a navegação
 * do site é client-side, a primeira sessão de quem chega por anúncio nunca era
 * medida. Agora toda gravação passa por `saveConsent`, que avisa por evento
 * todas as instâncias do hook, e elas aplicam na hora.
 */

import { useState, useEffect, useCallback } from 'react'

export interface CookiePreferences {
  necessary: boolean
  analytics: boolean
  marketing: boolean
  functional: boolean
}

export interface CookieConsent {
  preferences: CookiePreferences
  timestamp: string
  version: string
}

const STORAGE_KEY = 'cookie_consent'
/** a escolha foi gravada ou apagada — todas as instâncias releem */
const CONSENT_CHANGED = 'flex:cookie-consent'
/** alguém pediu para escolher de novo — o banner reabre */
export const CONSENT_REOPEN = 'flex:cookie-consent-reopen'

const MINIMAL: CookiePreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
  functional: false,
}

/** Lê a escolha gravada. `null` quando não há escolha válida e vigente. */
export function readConsent(): CookiePreferences | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return null
    const consent: CookieConsent = JSON.parse(saved)

    /* Um registro sem `preferences` (formato antigo, ou escrito à mão)
       zerava o estado e derrubava a página. Sem forma válida não há
       consentimento comprovável: descarta e pergunta de novo — o padrão
       seguro sob a LGPD é NÃO tratar. */
    if (!consent?.preferences || typeof consent.preferences !== 'object') {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }

    // passou de um ano: pede de novo
    const days = (Date.now() - new Date(consent.timestamp).getTime()) / 86_400_000
    if (!(days <= 365)) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }

    return { ...consent.preferences, necessary: true }
  } catch {
    return null
  }
}

/** Grava a escolha e avisa quem carrega os scripts. */
export function saveConsent(preferences: CookiePreferences) {
  const consent: CookieConsent = {
    preferences: { ...preferences, necessary: true },
    timestamp: new Date().toISOString(),
    version: '1.0',
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(consent))
  } catch {
    // navegação privada sem storage: vale para esta página e só
  }
  window.dispatchEvent(new Event(CONSENT_CHANGED))
}

function clearCookies(prefixes: string[]) {
  document.cookie
    .split(';')
    .map(cookie => cookie.split('=')[0].trim())
    .filter(name => prefixes.some(prefix => name.startsWith(prefix)))
    .forEach(name => {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=.${window.location.hostname}`
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/`
    })
}

function loadGoogleAnalytics() {
  const GA_ID = process.env.NEXT_PUBLIC_GA_ID
  // sem ID não há o que carregar; o antigo 'G-XXXXXXXXXX' baixava o script à toa
  if (!GA_ID) return
  // mais de uma instância do hook aplica ao mesmo tempo: o script entra uma vez
  if (typeof window.gtag === 'function' || document.querySelector('script[src*="googletagmanager"]')) {
    return
  }

  window.dataLayer = window.dataLayer || []
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer?.push(arguments)
  }
  window.gtag('js', new Date())
  window.gtag('config', GA_ID, { anonymize_ip: true, cookie_flags: 'secure;samesite=lax' })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`
  document.head.appendChild(script)
}

function removeGoogleAnalytics() {
  document.querySelectorAll('script[src*="googletagmanager"]').forEach(script => script.remove())
  clearCookies(['_ga', '_gid'])
  window.gtag = undefined
  window.dataLayer = undefined
}

function loadMarketingScripts() {
  const FB_PIXEL_ID = process.env.NEXT_PUBLIC_FB_PIXEL_ID
  if (!FB_PIXEL_ID || window.fbq) return

  const script = document.createElement('script')
  script.innerHTML = `
    !function(f,b,e,v,n,t,s)
    {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
    n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];
    s.parentNode.insertBefore(t,s)}(window, document,'script',
    'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', '${FB_PIXEL_ID}');
    fbq('track', 'PageView');
  `
  document.head.appendChild(script)
}

function removeMarketingScripts() {
  document.querySelectorAll('script[src*="facebook.net"]').forEach(script => script.remove())
  clearCookies(['_fbp', '_fbc'])
  window.fbq = undefined
}

function loadFunctionalScripts() {
  const HOTJAR_ID = process.env.NEXT_PUBLIC_HOTJAR_ID
  if (HOTJAR_ID && !window.hj) {
    const script = document.createElement('script')
    script.innerHTML = `
      (function(h,o,t,j,a,r){
        h.hj=h.hj||function(){(h.hj.q=h.hj.q||[]).push(arguments)};
        h._hjSettings={hjid:${HOTJAR_ID},hjsv:6};
        a=o.getElementsByTagName('head')[0];
        r=o.createElement('script');r.async=1;
        r.src=t+h._hjSettings.hjid+j+h._hjSettings.hjsv;
        a.appendChild(r);
      })(window,document,'https://static.hotjar.com/c/hotjar-','.js?sv=');
    `
    document.head.appendChild(script)
  }

  const ZENDESK_KEY = process.env.NEXT_PUBLIC_ZENDESK_KEY
  if (ZENDESK_KEY && !window.zE) {
    const script = document.createElement('script')
    script.async = true
    script.src = `https://static.zdassets.com/ekr/snippet.js?key=${ZENDESK_KEY}`
    document.head.appendChild(script)
  }
}

function removeFunctionalScripts() {
  document.querySelectorAll('script[src*="hotjar.com"]').forEach(script => script.remove())
  document.querySelectorAll('script[src*="zdassets.com"]').forEach(script => script.remove())
  clearCookies(['_hj', 'ZD-', 'user_preferences'])
  window.hj = undefined
  window.zE = undefined
}

/** Carrega o que foi aceito e tira o que foi recusado. */
function applyPreferences(prefs: CookiePreferences) {
  if (prefs.analytics) loadGoogleAnalytics()
  else removeGoogleAnalytics()

  if (prefs.marketing) loadMarketingScripts()
  else removeMarketingScripts()

  if (prefs.functional) loadFunctionalScripts()
  else removeFunctionalScripts()

  window.dispatchEvent(new CustomEvent('cookiePreferencesChanged', { detail: prefs }))
}

export function useCookieManager() {
  const [hasConsent, setHasConsent] = useState<boolean | null>(null)
  const [preferences, setPreferences] = useState<CookiePreferences>(MINIMAL)
  const [isLoading, setIsLoading] = useState(true)

  // lê a escolha ao montar e de novo a cada gravação, venha de onde vier
  useEffect(() => {
    const sync = () => {
      const stored = readConsent()
      setPreferences(stored ?? MINIMAL)
      setHasConsent(stored !== null)
      setIsLoading(false)
    }
    sync()
    window.addEventListener(CONSENT_CHANGED, sync)
    return () => window.removeEventListener(CONSENT_CHANGED, sync)
  }, [])

  // aplica quando há escolha; sem escolha nada de terceiro é carregado
  useEffect(() => {
    if (hasConsent && !isLoading) applyPreferences(preferences)
  }, [hasConsent, preferences, isLoading])

  const savePreferences = useCallback((next: CookiePreferences) => saveConsent(next), [])
  const acceptAll = useCallback(
    () => saveConsent({ necessary: true, analytics: true, marketing: true, functional: true }),
    []
  )
  const rejectAll = useCallback(() => saveConsent(MINIMAL), [])

  // apaga a escolha, tira os scripts e reabre o banner na hora
  const resetConsent = useCallback(() => {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // sem storage não há o que apagar
    }
    applyPreferences(MINIMAL)
    window.dispatchEvent(new Event(CONSENT_CHANGED))
    window.dispatchEvent(new Event(CONSENT_REOPEN))
  }, [])

  const isAllowed = useCallback(
    (type: keyof CookiePreferences): boolean => {
      if (!hasConsent) return type === 'necessary'
      return preferences[type]
    },
    [hasConsent, preferences]
  )

  return {
    // Estado
    hasConsent,
    preferences,
    isLoading,

    // Funções
    savePreferences,
    acceptAll,
    rejectAll,
    resetConsent,
    isAllowed,

    // Utilitários
    shouldShowBanner: hasConsent === false && !isLoading,
  }
}

// Hook para componentes que precisam verificar permissões específicas
export function useCookiePermission(type: keyof CookiePreferences) {
  const { isAllowed } = useCookieManager()
  return isAllowed(type)
}

// Hook para tracking condicionado
export function useConditionalTracking() {
  const { isAllowed } = useCookieManager()

  const trackEvent = useCallback((eventName: string, parameters?: Record<string, any>) => {
    if (isAllowed('analytics') && window.gtag) {
      window.gtag('event', eventName, parameters)
    }
  }, [isAllowed])

  const trackPageView = useCallback((path: string) => {
    if (isAllowed('analytics') && window.gtag) {
      window.gtag('config', process.env.NEXT_PUBLIC_GA_ID, {
        page_path: path
      })
    }
  }, [isAllowed])

  const trackConversion = useCallback((conversionId: string, value?: number) => {
    if (isAllowed('marketing')) {
      // Google Ads
      if (window.gtag) {
        window.gtag('event', 'conversion', {
          send_to: conversionId,
          value: value
        })
      }

      // Facebook Pixel
      if (window.fbq) {
        window.fbq('track', 'Purchase', { value: value })
      }
    }
  }, [isAllowed])

  return {
    trackEvent,
    trackPageView,
    trackConversion,
    canTrack: isAllowed('analytics'),
    canTrackConversions: isAllowed('marketing')
  }
}

// Tipos para o Window object
declare global {
  interface Window {
    gtag?: (...args: any[]) => void
    dataLayer?: any[]
    fbq?: (...args: any[]) => void
    hj?: (...args: any[]) => void
    zE?: (...args: any[]) => void
  }
}
