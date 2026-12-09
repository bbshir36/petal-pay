import React, { useEffect, useState, useRef } from 'react'
import { useNavigate, useBlocker } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'
import { config as c } from '../config/appConfig'
import { usePayment } from '../context/PaymentContext'
import { useAuth } from '../context/AuthContext'
import {
  Receiver,
  Header,
  History,
  Icon,
  money,
  Badge,
} from '../components/Layout'
import { PinKeypad } from '../components/PinKeypad'
import { Sheet } from '../components/Sheet'
function displayAmount(raw) {
  const [whole, frac] = raw.split('.')
  return money(whole) + (frac === undefined ? '' : '.' + frac)
}
export function AmountEntry({ selection = false }) {
  const { tx, patch } = usePayment(),
    nav = useNavigate(),
    [message, edit] = useState(null)
  const busy = tx.status === 'processing',
    timer = useRef(),
    pending = useRef(false),
    mounted = useRef(true),
    { check } = useAuth()
  useBlocker(() => pending.current)
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      clearTimeout(timer.current)
    }
  }, [])
  function press(key) {
    let value = tx.amount
    if (key === 'erase') value = value.slice(0, -1)
    else if (key === '.' && !value.includes('.')) value = (value || '0') + '.'
    else if (/^\d$/.test(key)) value = (value + key).replace(/^0+(?=\d)/, '')
    if (/^\d{0,9}(\.\d{0,2})?$/.test(value)) patch({ amount: value })
  }
  function simulate() {
    if (pending.current) return
    pending.current = true
    patch({ status: 'processing' })
    const delay =
      c.simulation.min +
      Math.floor(Math.random() * (c.simulation.max - c.simulation.min + 1))
    timer.current = setTimeout(async () => {
      if (!(await check()) || !mounted.current) return
      pending.current = false
      patch({
        status: 'complete',
        completed: new Date().toISOString(),
        internalId: crypto.randomUUID(),
      })
      nav('/thanks', { replace: true })
    }, delay)
  }
  return (
    <main className="amount">
      <Header back="/scan" />
      <Receiver />
      <History />
      <div className="amountMiddle">
        <h1>{displayAmount(tx.amount)}</h1>
        <button onClick={() => edit(tx.message)}>
          {tx.message || 'Add Message'}
        </button>
      </div>
      <div className="amountBottom">
        <button
          className="primary"
          disabled={!(Number(tx.amount) > 0)}
          onClick={() => nav('/payment')}
        >
          Continue
        </button>
        <PinKeypad amount onKey={press} />
      </div>
      {message !== null && (
        <Sheet title="Add message" close={() => edit(null)}>
          <label>
            Optional message
            <input
              autoFocus
              maxLength={160}
              value={message}
              onChange={(e) => edit(e.target.value)}
            />
          </label>
          <button
            className="primary"
            onClick={() => {
              patch({ message: message.trim() })
              edit(null)
            }}
          >
            Save message
          </button>
        </Sheet>
      )}
      {selection && (
        <Sheet
          title="Payment selection"
          close={() => nav('/amount', { replace: true })}
          disabled={busy}
        >
          <Badge />
          <Receiver total />
          <h2>Pay with Demo UPI</h2>
          <div className="methods">
            {['bank', 'wallet'].map((k) => (
              <label key={k}>
                <input
                  type="radio"
                  name="method"
                  checked={tx.method === k}
                  disabled={busy}
                  onChange={() => patch({ method: k })}
                />
                <span>
                  <b>
                    {k === 'bank'
                      ? c.accounts.bank + ' ••' + c.accounts.ending
                      : c.accounts.wallet}
                  </b>
                  <small>
                    {k === 'bank'
                      ? 'Fictional account'
                      : 'Virtual balance · ' + money(c.accounts.balance)}
                  </small>
                </span>
                <Icon
                  src={
                    k === 'bank' ? c.accounts.bankIcon : c.accounts.walletIcon
                  }
                />
              </label>
            ))}
          </div>
          <button className="primary" disabled={busy} onClick={simulate}>
            {busy ? (
              <>
                <LoaderCircle className="spin" />
                {c.simulation.processing}
              </>
            ) : (
              'Simulate Pay ' + money(tx.amount)
            )}
          </button>
          <small className="centered">Demo only · No funds transferred</small>
        </Sheet>
      )}
    </main>
  )
}
