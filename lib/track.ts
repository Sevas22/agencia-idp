/**
 * Eventos de conversión para GA4 y el Pixel de Meta desde componentes de cliente.
 * Si la analítica no cargó (desarrollo, bloqueadores), no hace nada.
 */
type Params = Record<string, string | number | undefined>

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void
    fbq?: (...args: unknown[]) => void
  }
}

export function trackEvent(name: string, params: Params = {}, pixel?: { event: string; params?: Params }) {
  if (typeof window === 'undefined') return
  window.gtag?.('event', name, { page_path: window.location.pathname, ...params })
  if (pixel) window.fbq?.('track', pixel.event, pixel.params ?? {})
}

/** Un lead real: queda como evento clave generate_lead en GA4 y como Lead en Meta. */
export const trackLead = (method: string, params: Params = {}) => trackEvent('generate_lead', { method, ...params }, { event: 'Lead', params: { content_name: method } })

/** Evita contar dos veces la misma conversión si el usuario recarga la página. */
export function once(key: string, fn: () => void) {
  try {
    const storageKey = `idp-track:${key}`
    if (window.sessionStorage.getItem(storageKey)) return
    window.sessionStorage.setItem(storageKey, '1')
  } catch {
    // Sin sessionStorage (modo privado estricto): se registra igual.
  }
  fn()
}
