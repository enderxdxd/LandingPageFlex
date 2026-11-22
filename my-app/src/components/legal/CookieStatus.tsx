'use client'

/**
 * O estado de uma categoria de cookies para quem está lendo: a escolha vive no
 * navegador, então só o cliente sabe responder.
 */

import { useCookieManager } from '@/hooks/useCookieManager'

export default function CookieStatus({ category }: { category: string }) {
  const { preferences } = useCookieManager()

  if (category === 'necessary') {
    return (
      <span className="cookie-status" data-on="true">
        Sempre Ativo
      </span>
    )
  }

  const on = Boolean(preferences[category as keyof typeof preferences])
  return (
    <span className="cookie-status" data-on={on}>
      {on ? 'Ativo' : 'Inativo'}
    </span>
  )
}
