// Run from a terminal. Raw input keeps the passcode out of shell history and echo.
import { randomBytes, scryptSync } from 'node:crypto'
import { writeFileSync, existsSync } from 'node:fs'
if (!process.stdin.isTTY || existsSync('.env'))
  throw Error(
    'Run in a terminal with no existing .env (rename it first to rotate).',
  )
function readPin(prompt) {
  process.stdout.write(prompt)
  return new Promise((resolve) => {
    let value = ''
    const input = process.stdin
    input.setRawMode(true)
    input.resume()
    const onData = (bytes) => {
      for (const key of bytes.toString()) {
        if (key === '\x03') {
          input.setRawMode(false)
          process.exit(1)
        }
        if (key === '\r' || key === '\n') {
          input.off('data', onData)
          input.setRawMode(false)
          input.pause()
          console.log()
          resolve(value)
          return
        }
        if (key === '\x7f' || key === '\b') value = value.slice(0, -1)
        else value += key
      }
    }
    input.on('data', onData)
  })
}
const pin = await readPin('Choose four digits (hidden): ')
if (!/^\d{4}$/.test(pin) || pin !== (await readPin('Confirm: ')))
  throw Error('Use four matching digits.')
const salt = randomBytes(16).toString('hex')
writeFileSync(
  '.env',
  'APP_ORIGIN=http://localhost:5173\nPIN_VERIFIER=' +
    salt +
    ':' +
    scryptSync(pin, salt, 32).toString('hex') +
    '\n',
  { mode: 0o600, flag: 'wx' },
)
console.log('Created .env. Restart the server to apply.')
