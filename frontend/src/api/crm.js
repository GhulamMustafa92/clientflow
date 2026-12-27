export const API_URL = (
  import.meta.env.DEV ? '' : (import.meta.env.VITE_API_URL || '')
).replace(/\/+$/, '')

export async function crmRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  })
  const body = await response.text()
  let result

  try {
    result = body ? JSON.parse(body) : {}
  } catch (err) {
    if (!(err instanceof SyntaxError)) throw err
    throw new Error(
      `CRM API returned a non-JSON response (${response.status}). Check the API URL and deploy the backend routes.`
    )
  }

  if (!response.ok) throw new Error(result.error || result.message || 'CRM request failed')
  return result
}
