import type { MetadataRoute } from 'next'
import { site } from '@/lib/site'

export default function robots(): MetadataRoute.Robots {
  // Rastreadores de buscadores con IA permitidos de forma explícita.
  const aiBots = ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'PerplexityBot', 'ClaudeBot', 'Claude-SearchBot', 'Google-Extended', 'Bingbot']
  return {
    // /api/ son endpoints internos (diagnóstico, pagos): no son páginas y Google los reportaba como 404.
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] }, ...aiBots.map((userAgent) => ({ userAgent, allow: '/', disallow: ['/admin/', '/api/'] }))],
    sitemap: `${site.url}/sitemap.xml`,
  }
}
