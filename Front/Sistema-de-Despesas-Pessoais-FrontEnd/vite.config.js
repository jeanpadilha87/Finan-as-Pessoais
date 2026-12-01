import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

const projectRoot = dirname(fileURLToPath(import.meta.url))

function securityHeaders(apiOrigin, allowHmr) {
  const connectSources = ["'self'", apiOrigin]
  if (allowHmr) connectSources.push("ws:", "wss:")

  return {
    "Content-Security-Policy": [
      "default-src 'self'",
      "base-uri 'self'",
      "object-src 'none'",
      "frame-ancestors 'none'",
      "form-action 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob:",
      "font-src 'self' data:",
      `connect-src ${connectSources.join(" ")}`,
    ].join("; "),
    "X-Frame-Options": "DENY",
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, projectRoot, "VITE_")
  const apiUrl = env.VITE_API_URL || "http://localhost:3000"
  const apiOrigin = new URL(apiUrl).origin

  return {
    plugins: [react()],
    server: { headers: securityHeaders(apiOrigin, true) },
    preview: { headers: securityHeaders(apiOrigin, false) },
  }
})
