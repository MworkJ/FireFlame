import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { policies, render, type Policy } from './src/policies'

const slugs = Object.keys(policies) as Policy[]

// Fills /contact/, /shipping/ and the others with the text in src/policies.ts
const policyPages: Plugin = {
  name: 'policy-pages',
  transformIndexHtml: {
    order: 'pre',
    handler(html, { path }) {
      const slug = slugs.find((s) => path.startsWith(`/${s}/`))
      if (!slug) return html
      return html
        .replace('<!--title-->', () => `${policies[slug].title} | Fireflame`)
        .replace('<!--about-->', () => policies[slug].about)
        .replace('<!--page-->', () => render(slug))
    },
  },
}

export default defineConfig({
  base: './',
  plugins: [react(), policyPages],
  build: { rollupOptions: { input: ['index.html', 'order/index.html', ...slugs.map((s) => `${s}/index.html`)] } },
})
