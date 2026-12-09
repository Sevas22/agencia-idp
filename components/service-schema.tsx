import type { Lang } from '@/lib/i18n'
import { pick } from '@/lib/i18n'
import type { Page } from '@/lib/content'
import { site } from '@/lib/site'

type ServiceInfo = { es: string; en: string; type: string; offer?: { price: string; currency: string } }

/** Páginas de servicio que no usan phase-page (esas ya publican su propio Schema Service). */
const services: Record<string, ServiceInfo> = {
  'impulsa-desarrollo-producto-minimo-viable': { es: 'Desarrollo de MVP (producto mínimo viable)', en: 'MVP development', type: 'MVP development', offer: { price: '1000', currency: 'USD' } },
  'software-nearshore-en-colombia': { es: 'Desarrollo de software nearshore en Colombia', en: 'Nearshore software development in Colombia', type: 'Nearshore software development' },
  'empresa-de-transformacion-digital': { es: 'Transformación digital para empresas', en: 'Digital transformation', type: 'Digital transformation consulting' },
  'automatizaciones-con-ia': { es: 'Automatizaciones con inteligencia artificial', en: 'AI automation', type: 'AI automation' },
  'agencia-de-software-en-colombia': { es: 'Desarrollo de software en Colombia', en: 'Software development company in Colombia', type: 'Software development' },
  'shopify-en-colombia': { es: 'Desarrollo de tiendas Shopify', en: 'Shopify store development', type: 'E-commerce development' },
  'empresa-de-desarrollo-de-software-en-republica-dominicana': { es: 'Desarrollo de software en República Dominicana', en: 'Software development in the Dominican Republic', type: 'Software development' },
  'agencia-de-software-en-santa-marta': { es: 'Desarrollo de software en Santa Marta', en: 'Software development in Santa Marta', type: 'Software development' },
}

/** Páginas que ya publican su FAQPage desde su propio componente (MvpGuide). */
const ownFaqSchema = new Set(['impulsa-desarrollo-producto-minimo-viable'])

const plain = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

/**
 * Datos estructurados de las páginas compuestas: Service (si es un servicio), BreadcrumbList
 * y FAQPage con las preguntas que la página ya muestra.
 */
export function PageSchema({ slug, page, pathname, lang }: { slug: string; page: Page; pathname: string; lang: Lang }) {
  const url = `${site.url}${pathname}`
  const home = `${site.url}${pick(lang, '/', '/en/')}`
  const info = services[slug]
  const name = info ? pick(lang, info.es, info.en) : page.seo.title.split('|')[0].trim()
  const graph: object[] = []

  if (info) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      '@id': `${url}#service`,
      name,
      serviceType: info.type,
      description: page.seo.description,
      url,
      provider: { '@id': `${site.url}/#organization` },
      areaServed: ['CO', 'US', 'MX', 'DO', 'CR', 'ES', 'BR'],
      availableLanguage: ['es', 'en'],
      inLanguage: pick(lang, 'es-CO', 'en'),
      ...(info.offer
        ? {
            offers: {
              '@type': 'Offer',
              priceSpecification: { '@type': 'PriceSpecification', minPrice: info.offer.price, priceCurrency: info.offer.currency },
              url,
            },
          }
        : {}),
    })
  }

  graph.push({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: pick(lang, 'Inicio', 'Home'), item: home },
      { '@type': 'ListItem', position: 2, name, item: url },
    ],
  })

  const faqs = page.sections.flatMap((s) => s.blocks).filter((b): b is { t: 'faq'; q: string; a: string } => b.t === 'faq')
  if (faqs.length > 0 && !ownFaqSchema.has(slug)) {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map((f) => ({ '@type': 'Question', name: plain(f.q), acceptedAnswer: { '@type': 'Answer', text: plain(f.a) } })),
    })
  }

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }} />
}
