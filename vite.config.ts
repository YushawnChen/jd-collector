import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

/**
 * Security policy for the published page (not the dev server, which needs a live connection).
 * The page has no server and needs none, so it is forbidden to talk to the network at all:
 * no fetch, no images or fonts from elsewhere, no forms, no plugins. Even if something hostile
 * got into the page, it could not send your jobs anywhere.
 *  - script 'unsafe-inline': the whole app is inline (one file), and the "Grab JD" bookmark must be
 *    able to run here for the practice step.
 *  - worker blob: the confetti runs in a small worker made in memory.
 */
const CSP = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "worker-src blob:",
  "connect-src 'none'",
  "media-src 'none'",
  "object-src 'none'",
  "frame-src 'none'",
  "manifest-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

function securityHeaders(): Plugin {
  return {
    name: 'jdc-security-meta',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />\n    <meta name="referrer" content="no-referrer" />`,
      ),
  }
}

// Builds one self-contained HTML file that works when opened from disk (file://) or from any static host.
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile(), securityHeaders()],
  base: './',
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
})
