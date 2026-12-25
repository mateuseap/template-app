import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import project from './project.json' with { type: 'json' }

const icon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="8" fill="oklch(50% .16 ${project.hue})"/><text x="16" y="23" font-family="system-ui" font-size="20" font-weight="700" text-anchor="middle" fill="#fff">${project.title[0]}</text></svg>`

// The title, the description, the icon and the colour of the page come from project.json.
const named: Plugin = {
  name: 'project',
  transformIndexHtml: () => [
    { tag: 'title', children: project.title },
    { tag: 'meta', attrs: { name: 'description', content: project.about } },
    { tag: 'meta', attrs: { property: 'og:title', content: project.title } },
    { tag: 'meta', attrs: { property: 'og:description', content: project.about } },
    { tag: 'style', children: `:root { --hue: ${project.hue} }` },
    { tag: 'link', attrs: { rel: 'icon', href: `data:image/svg+xml,${encodeURIComponent(icon)}` } },
  ],
}

export default defineConfig({
  root: 'client',
  build: { outDir: '../dist', emptyOutDir: true },
  plugins: [react(), named],
  server: { proxy: { '/api': 'http://localhost:8080' } },
})
