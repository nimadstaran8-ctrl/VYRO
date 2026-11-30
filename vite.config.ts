import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { localizedPath, productPath, PUBLIC_PAGE_PATHS, SITE_LANGUAGES, SITE_ORIGIN } from './src/constants/seo.ts'
import { ROUTES } from './src/constants/routes.ts'
import { products } from './src/data/mock/products.ts'

// Update only when the homepage copy or search metadata changes materially.
const HOME_CONTENT_LAST_MODIFIED = '2026-11-30T21:18:16+03:30'

function mobileHomeStyles(): Plugin {
  const critical = readFileSync(new URL('./src/styles/mobile-home-critical.css', import.meta.url), 'utf8')

  return {
    name: 'vyro-mobile-home-styles',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        // The generated stylesheet still loads normally at desktop widths.
        return html.replace(/<link rel="stylesheet"[^>]*href="([^"]+\.css)"[^>]*>/g, (link) => {
          const desktop = link.replace('>', ' media="(min-width: 640px), print">')
          const mobile = link.replace('>', ' media="not all" data-mobile-styles onload="this.media=\'not all and (min-width: 640px)\'" onerror="this.media=\'not all and (min-width: 640px)\'">')
          const noScript = link.replace('>', ' media="not all and (min-width: 640px)">')

          return `<style>${critical}</style>\n    ${desktop}\n    ${mobile}\n    <noscript>${noScript}</noscript>`
        })
      },
    },
  }
}

function searchFiles(): Plugin {
  return {
    name: 'vyro-search-files',
    apply: 'build',
    generateBundle() {
      const paths = new Set<string>(PUBLIC_PAGE_PATHS)
      for (const product of products) {
        if (product.status !== 'draft') paths.add(productPath(product.slug))
      }

      const entries = [...paths].flatMap((path) => {
        const alternates = SITE_LANGUAGES.map((locale) =>
          `    <xhtml:link rel="alternate" hreflang="${locale}" href="${SITE_ORIGIN}${localizedPath(path, locale)}"/>`,
        )
        return SITE_LANGUAGES.map((locale) => [
          '  <url>',
          `    <loc>${SITE_ORIGIN}${localizedPath(path, locale)}</loc>`,
          ...(path === ROUTES.HOME ? [`    <lastmod>${HOME_CONTENT_LAST_MODIFIED}</lastmod>`] : []),
          ...alternates,
          `    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE_ORIGIN}${path}"/>`,
          '  </url>',
        ].join('\n'))
      })
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
          ...entries,
          '</urlset>',
          '',
        ].join('\n'),
      })
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`,
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), mobileHomeStyles(), searchFiles()],
  build: {
    rolldownOptions: {
      input: [
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./en/index.html', import.meta.url)),
      ],
    },
  },
})
