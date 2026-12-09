import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomInt, randomBytes, scryptSync } from 'node:crypto'
import { config } from '../src/config/appConfig.js'
test('single-user PIN lockout, protected module, CSRF, logout and expiry', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'petal-test-'))
  const pin = String(randomInt(10000)).padStart(4, '0')
  const wrong = pin === '0000' ? '1111' : '0000'
  const salt = randomBytes(16).toString('hex')
  Object.assign(process.env, {
    APP_ORIGIN: 'https://petal.example',
    PIN_VERIFIER: salt + ':' + scryptSync(pin, salt, 32).toString('hex'),
    RATE_FILE: join(dir, 'attempts'),
  })
  const { api } = await import('../server/auth.js')
  const server = http.createServer((req, res) =>
    api(req, res, () => res.end('module')),
  )
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = 'http://127.0.0.1:' + server.address().port,
    originalNow = Date.now
  let offset = 0
  Date.now = () => originalNow() + offset
  function post(action, body = {}, headers = {}) {
    return fetch(base + '/api/' + action, {
      method: 'POST',
      headers: {
        Origin: process.env.APP_ORIGIN,
        'Content-Type': 'application/json',
        ...headers,
      },
      body: JSON.stringify(body),
    })
  }
  try {
    assert.equal((await fetch(base + '/private/test.js')).status, 401)
    assert.equal(
      (await post('unlock', { pin }, { Origin: 'https://other.example' }))
        .status,
      403,
    )
    for (let i = 1; i <= config.lock.maxAttempts; i++)
      assert.equal(
        (await post('unlock', { pin: wrong })).status,
        i === config.lock.maxAttempts ? 429 : 401,
      )
    assert.equal((await post('unlock', { pin })).status, 429)
    offset += config.lock.lockoutMs + 10
    async function login() {
      const r = await post('unlock', { pin })
      assert.equal(r.status, 200)
      assert.match(r.headers.get('cache-control'), /no-store/)
      const cookie = r.headers.get('set-cookie')
      for (const attr of ['__Host-', 'HttpOnly', 'Secure', 'SameSite=Strict'])
        assert.ok(cookie.includes(attr))
      return {
        Cookie: cookie.split(';')[0],
        'X-Petal-Session': (await r.json()).proof,
      }
    }
    const headers = await login()
    assert.equal(
      (await post('session', {}, { Cookie: headers.Cookie })).status,
      401,
    )
    assert.equal((await post('session', {}, headers)).status, 200)
    assert.equal(
      (await fetch(base + '/private/test.js', { headers })).status,
      200,
    )
    assert.equal((await post('lock', {}, headers)).status, 200)
    assert.equal((await post('session', {}, headers)).status, 401)
    const next = await login()
    offset += config.lock.sessionMs + 10
    assert.equal((await post('session', {}, next)).status, 401)
    assert.equal(
      (await fetch(base + '/private/test.js', { headers: next })).status,
      401,
    )
  } finally {
    Date.now = originalNow
    server.closeAllConnections()
    server.close()
    rmSync(dir, { recursive: true, force: true })
  }
})
