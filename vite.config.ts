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

function homeStyles(): Plugin {
  const critical = readFileSync(new URL('./src/styles/home-critical.css', import.meta.url), 'utf8')

  return {
    name: 'vyro-home-styles',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        return html.replace(/<link rel="stylesheet"[^>]*href="[^"]+\.css"[^>]*>/, (link) => {
          const deferred = link.replace('>', ' media="not all" data-home-styles onload="this.media=\'all\'" onerror="this.media=\'all\'">')
          // Both entry documents can also be served as fallback HTML for client routes.
          const homepagePaths = html.includes('<html lang="en"') ? ['/en/', '/en'] : ['/']
          const enableOnOtherRoutes = `<script>if (!${JSON.stringify(homepagePaths)}.includes(location.pathname)) document.querySelector('[data-home-styles]').media = 'all';</script>`

          return `<style>${critical}</style>\n    ${deferred}\n    ${enableOnOtherRoutes}\n    <noscript>${link}</noscript>`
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
  plugins: [react(), tailwindcss(), homeStyles(), searchFiles()],
  build: {
    rolldownOptions: {
      input: [
        fileURLToPath(new URL('./index.html', import.meta.url)),
        fileURLToPath(new URL('./en/index.html', import.meta.url)),
      ],
    },
  },
})
