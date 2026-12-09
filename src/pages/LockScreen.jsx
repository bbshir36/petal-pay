import React, { useEffect, useState, useRef } from 'react'
import { LockKeyhole } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { config } from '../config/appConfig'
import { PinKeypad } from '../components/PinKeypad'
import '../styles/lockScreen.css'
export function LockScreen() {
  const { unlock } = useAuth(),
    l = config.lock
  const [digits, setDigits] = useState(''),
    [error, setError] = useState(''),
    [wait, setWait] = useState(0),
    [now, setNow] = useState(Date.now),
    [busy, setBusy] = useState(false),
    [shake, setShake] = useState(0)
  const pending = useRef(false)
  useEffect(() => {
    if (wait > now) {
      const t = setInterval(() => setNow(Date.now()), 300)
      return () => clearInterval(t)
    }
  }, [wait, now >= wait])
  async function submit(pin) {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    try {
      await unlock(pin)
    } catch (e) {
      setDigits('')
      setShake((s) => s + 1)
      setWait(e.retryAt || 0)
      setNow(Date.now())
      setError(
        e.status === 401
          ? 'Incorrect passcode. Try again.'
          : e.status === 429
            ? ''
            : 'Connection unavailable. Try again.',
      )
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  function key(k) {
    if (busy || wait > now) return
    const next = k === 'erase' ? digits.slice(0, -1) : digits + k
    setError('')
    setDigits(next)
    if (next.length === l.pinLength) void submit(next)
  }
  return (
    <main className="lock">
      <div className="lockBrand">
        <img src={l.logo} alt="" />
        {config.brand.name}
      </div>
      <div className="lockBody">
        <div className="lockSeal">
          <LockKeyhole />
        </div>
        <h1>{l.heading}</h1>
        <p>{l.subtitle}</p>
        {l.enabled ? (
          <>
            <div
              key={shake}
              className={'dots ' + (shake ? 'shake' : '')}
              aria-label={digits.length + ' digits entered'}
            >
              {Array.from({ length: l.pinLength }, (_, i) => (
                <i key={i} className={i < digits.length ? 'filled' : ''} />
              ))}
            </div>
            <div className="feedback" role="status">
              {wait > now
                ? 'Try again in ' + Math.ceil((wait - now) / 1000) + ' seconds.'
                : error}
            </div>
            <PinKeypad onKey={key} disabled={busy || wait > now} />
          </>
        ) : (
          <>
            <button onClick={() => submit('')}>Open public demo</button>
            <p>{error}</p>
          </>
        )}
      </div>
      <footer>
        <b className="tag">SANDBOX</b>{' '}
        {l.enabled
          ? 'Private demonstration application'
          : 'Public demonstration application'}
      </footer>
    </main>
  )
}
