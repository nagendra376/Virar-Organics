export function apiFetch(path: string, options?: RequestInit) {
  const configuredUrl = process.env.API_URL
  if (!configuredUrl) throw new Error('API_URL is missing')
  const baseUrl = configuredUrl.replace(/\/+$/, '').replace(/\/api$/, '')
  return fetch(`${baseUrl}/api${path}`, { ...options, cache: 'no-store' })
}
