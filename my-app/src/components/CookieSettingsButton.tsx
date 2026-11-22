'use client'

/**
 * Reabre a escolha de cookies.
 *
 * Era uma pílula fixa no canto inferior esquerdo — o mesmo canto do botão do
 * WhatsApp — com um ícone de cookie girando sem parar. Agora é um botão comum
 * no ponto do texto que fala de preferências: aparece onde a pessoa está
 * lendo sobre isso, e só ali.
 */

import { useCookieManager } from '@/hooks/useCookieManager'

export default function CookieSettingsButton() {
  const { resetConsent } = useCookieManager()

  return (
    <button className="btn btn-secondary" type="button" onClick={resetConsent}>
      Alterar preferências de cookies
    </button>
  )
}
