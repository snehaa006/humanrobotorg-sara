import { readFileSync } from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const SITE_URL = 'https://www.humanerobot.org'

/** Emits sitemap.xml with every static route plus each dynamic page (studies, team, glossary). */
function sitemap(): Plugin {
  const src = (file: string) => readFileSync(path.resolve(import.meta.dirname, 'src/data', file), 'utf8')
  const slugsIn = (file: string) => [...src(file).matchAll(/^\s+slug: "([^"]+)"/gm)].map((m) => m[1])

  return {
    name: 'sitemap',
    apply: 'build',
    generateBundle() {
      const glossary = JSON.parse(src('glossary.json')) as { slug: string }[]
      const paths = [
        '/',
        '/robotics-companies',
        '/research',
        '/our-work',
        '/about',
        '/contact',
        '/glossary',
        '/privacy',
        ...slugsIn('studies.ts').map((s) => `/studies/${s}`),
        ...slugsIn('team.ts').map((s) => `/team/${s}`),
        ...glossary.map((e) => `/glossary/${e.slug}`),
      ]
      const urls = paths.map((p) => `  <url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc></url>`).join('\n')
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), sitemap()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks, so a content change doesn't bust them.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/, priority: 3 },
            { name: 'motion', test: /node_modules[\\/](motion|motion-dom|motion-utils|framer-motion)[\\/]/, priority: 2 },
            { name: 'radix', test: /node_modules[\\/](radix-ui|@radix-ui|cmdk)[\\/]/, priority: 1 },
          ],
        },
      },
    },
  },
})
