import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react'
import { flushSync } from 'react-dom'
import { config } from '../config/appConfig'
import { auth } from '../services/authService'
const Context = createContext(null)
export const useAuth = () => useContext(Context)
export function AuthProvider({ children }) {
  const [open, setOpen] = useState(false)
  const active = useRef(null),
    hidden = useRef(0),
    generation = useRef(0)
  const lock = useCallback(() => {
    generation.current++
    const old = active.current
    active.current = null
    flushSync(() => setOpen(false))
    if (old) auth('lock', old.proof).catch(() => {})
  }, [])
  const valid = () =>
    active.current &&
    Date.now() < active.current.until &&
    (!hidden.current || Date.now() - hidden.current < config.lock.backgroundMs)
  async function unlock(pin) {
    const version = generation.current
    const session = await auth('unlock', null, { pin })
    if (version !== generation.current || document.hidden) {
      auth('lock', session.proof).catch(() => {})
      return
    }
    hidden.current = 0
    active.current = session
    setOpen(true)
  }
  async function check() {
    const session = active.current
    if (!valid()) {
      lock()
      return false
    }
    try {
      await auth('session', session.proof)
      return session === active.current && Boolean(valid())
    } catch {
      if (active.current === session) lock()
      return false
    }
  }
  useEffect(() => {
    let timer
    function visibility() {
      clearTimeout(timer)
      if (document.hidden) {
        hidden.current = Date.now()
        timer = setTimeout(lock, config.lock.backgroundMs)
      } else {
        if (active.current && !valid()) lock()
        else if (active.current) void check()
        hidden.current = 0
      }
    }
    const restore = (e) => {
      if (e.persisted) lock()
    }
    document.addEventListener('visibilitychange', visibility)
    window.addEventListener('pagehide', lock)
    window.addEventListener('pageshow', restore)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', visibility)
      window.removeEventListener('pagehide', lock)
      window.removeEventListener('pageshow', restore)
    }
  }, [lock])
  useEffect(() => {
    if (open) {
      const id = setTimeout(
        lock,
        Math.max(0, active.current.until - Date.now()),
      )
      return () => clearTimeout(id)
    }
  }, [open, lock])
  return (
    <Context.Provider value={{ open, unlock, lock, check }}>
      {children}
    </Context.Provider>
  )
}
