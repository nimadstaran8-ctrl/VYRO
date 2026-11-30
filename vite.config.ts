import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { productPath, PUBLIC_PAGE_PATHS, SITE_ORIGIN } from './src/constants/seo.ts'
import { products } from './src/data/mock/products.ts'

function searchFiles(): Plugin {
  return {
    name: 'vyro-search-files',
    apply: 'build',
    generateBundle() {
      const paths = new Set<string>(PUBLIC_PAGE_PATHS)
      for (const product of products) {
        if (product.status !== 'draft') paths.add(productPath(product.slug))
      }

      const entries = [...paths].map((path) => `  <url><loc>${SITE_ORIGIN}${path}</loc></url>`)
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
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
  plugins: [react(), tailwindcss(), searchFiles()],
})
