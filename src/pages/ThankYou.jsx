import React, { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { Header, Receiver, History, Nav, money } from '../components/Layout'
import { usePayment } from '../context/PaymentContext'
import { config as c } from '../config/appConfig'
export function ThankYou() {
  const { tx } = usePayment(),
    [offers, set] = useState([])
  useEffect(() => {
    const ctrl = new AbortController()
    fetch(c.offers.url, { signal: ctrl.signal })
      .then((r) => r.json())
      .then(set)
      .catch(() => {})
    return () => ctrl.abort()
  }, [])
  return (
    <>
      <Header back="/" />
      <main className="result">
        <h2>Thank You</h2>
        <Receiver total />
        <History />
        <section className="success">
          <Check />
          <b>DEMO — NO FUNDS TRANSFERRED</b>
          <h2>
            Payment simulation of {money(tx.amount)} to {tx.name} completed
            successfully.
          </h2>
          <time>
            {new Date(tx.completed).toLocaleString(undefined, {
              dateStyle: 'medium',
              timeStyle: 'short',
            })}
          </time>
          <div>
            <button disabled>View Details</button>
            <button disabled>Pay Again</button>
          </div>
        </section>
        <h2>Sample promotions</h2>
        <div className="offers">
          {offers
            .filter((o) => o.active)
            .map((o) => (
              <article key={o.id}>
                <div>
                  <small>{o.title}</small>
                  <strong>{o.discount}</strong>
                  <p>{o.description}</p>
                  <b>{o.button}</b>
                </div>
                <img
                  src={o.image}
                  alt=""
                  onError={(e) => {
                    if (!e.currentTarget.src.endsWith(c.offers.fallback))
                      e.currentTarget.src = c.offers.fallback
                  }}
                />
              </article>
            ))}
        </div>
      </main>
      <Nav />
    </>
  )
}
