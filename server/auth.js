import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { readFileSync, writeFileSync, renameSync } from 'node:fs'
import { config } from '../src/config/appConfig.js'
const policy = config.lock
const origin = new URL(process.env.APP_ORIGIN).origin
const local = origin === 'http://localhost:5173'
if (!local && !origin.startsWith('https://'))
  throw Error('Configure an HTTPS APP_ORIGIN.')
const verifier = process.env.PIN_VERIFIER || ''
if (policy.enabled && !/^[a-f0-9]{32}:[a-f0-9]{64}$/.test(verifier))
  throw Error('Generate PIN_VERIFIER with npm run pin.')
const cookie = local ? 'petal_local' : '__Host-petal'
const flags = '; Path=/; HttpOnly; SameSite=Strict' + (local ? '' : '; Secure')
const sessions = new Map()
const rateFile = process.env.RATE_FILE || '.petal-rate.json'
let rate
try {
  rate = JSON.parse(readFileSync(rateFile, 'utf8'))
} catch (e) {
  if (e.code !== 'ENOENT') throw e
  rate = { count: 0, until: 0 }
}
function saveRate(count, until = 0) {
  rate = { count, until }
  writeFileSync(rateFile + '.tmp', JSON.stringify(rate), { mode: 0o600 })
  renameSync(rateFile + '.tmp', rateFile)
}
export async function api(req, res, next) {
  if (new URL(req.url, 'http://localhost').pathname.startsWith('/private/')) {
    const id = (req.headers.cookie || '')
      .split('; ')
      .find((c) => c.startsWith(cookie + '='))
      ?.slice(cookie.length + 1)
    res.setHeader('Cache-Control', 'private, no-store')
    if (!(sessions.get(id)?.until > Date.now())) {
      res.writeHead(401)
      return res.end()
    }
    return next()
  }
  if (!req.url.startsWith('/api/')) return next()
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('Content-Type', 'application/json')
  const send = (status, body = {}) => {
    res.statusCode = status
    res.end(JSON.stringify(body))
  }
  if (
    req.method !== 'POST' ||
    req.headers.origin !== origin ||
    req.headers['content-type'] !== 'application/json'
  )
    return send(403)
  const token = (req.headers.cookie || '')
    .split('; ')
    .find((c) => c.startsWith(cookie + '='))
    ?.slice(cookie.length + 1)
  const now = Date.now()
  for (const [key, s] of sessions) if (s.until <= now) sessions.delete(key)
  try {
    if (req.url === '/api/unlock') {
      if (policy.enabled && rate.until > now)
        return send(429, { retryAt: rate.until })
      let raw = ''
      for await (const chunk of req) {
        raw += chunk
        if (raw.length > 256) return send(413)
      }
      const { pin } = JSON.parse(raw)
      // Recheck after reading the request body. Validation and accounting are atomic in this process.
      if (rate.until > Date.now()) return send(429, { retryAt: rate.until })
      if (policy.enabled) {
        const [salt, hash] = verifier.split(':')
        if (
          typeof pin !== 'string' ||
          !/^\d{4}$/.test(pin) ||
          !timingSafeEqual(Buffer.from(hash, 'hex'), scryptSync(pin, salt, 32))
        ) {
          const count = (rate.until ? 0 : rate.count) + 1
          saveRate(
            count,
            count >= policy.maxAttempts ? Date.now() + policy.lockoutMs : 0,
          )
          return send(rate.until ? 429 : 401, { retryAt: rate.until })
        }
        saveRate(0)
      }
      sessions.delete(token)
      const id = randomBytes(32).toString('hex'),
        proof = randomBytes(32).toString('hex'),
        until = Date.now() + policy.sessionMs
      sessions.set(id, { proof, until })
      res.setHeader(
        'Set-Cookie',
        cookie +
          '=' +
          id +
          flags +
          '; Max-Age=' +
          Math.ceil(policy.sessionMs / 1000),
      )
      return send(200, { proof, until })
    }
    const session = sessions.get(token)
    if (!session || session.proof !== req.headers['x-petal-session'])
      return send(401)
    if (req.url === '/api/lock') {
      sessions.delete(token)
      return send(200)
    }
    if (req.url === '/api/session') return send(200, { until: session.until })
    return send(404)
  } catch (e) {
    return send(e instanceof SyntaxError ? 400 : 503)
  }
}
