export async function auth(action, proof, body = {}) {
  const res = await fetch('/api/' + action, {
    method: 'POST',
    credentials: 'same-origin',
    cache: 'no-store',
    keepalive: action === 'lock',
    headers: {
      'Content-Type': 'application/json',
      'X-Petal-Session': proof || '',
    },
    body: JSON.stringify(body),
  })
  const data = await res.json()
  if (!res.ok)
    throw Object.assign(new Error('Authentication request failed'), {
      status: res.status,
      retryAt: data.retryAt,
    })
  return data
}
