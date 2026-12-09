import React from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, X, Search, LockKeyhole, ChevronRight } from 'lucide-react'
import { config as c } from '../config/appConfig'
import { useAuth } from '../context/AuthContext'
import { usePayment } from '../context/PaymentContext'
export const money = (n) =>
  '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 })
export function Icon({ src }) {
  return (
    <img
      className="icon"
      src={src}
      alt=""
      onError={(e) => {
        e.currentTarget.onerror = null
        if (!e.currentTarget.src.endsWith('/fallback.svg'))
          e.currentTarget.src = '/assets/fallback.svg'
      }}
    />
  )
}
export const Badge = () => <b className="tag"></b>
export function Header({ back }) {
  const nav = useNavigate(),
    { lock } = useAuth()
  return (
    <header>
      {back ? (
        <button aria-label="Back" onClick={() => nav(back)}>
          <ArrowLeft />
        </button>
      ) : (
        <span />
      )}
      <strong>
        <img
  className="brand-logo"
  src={c.brand.logo}
  alt={c.brand.name}
/>
<Badge/>
      </strong>
      {back ? (
        <button aria-label="Close" onClick={() => nav('/')}>
          <X />
        </button>
      ) : (
        <button aria-label="Lock application" onClick={lock}>
          <LockKeyhole />
        </button>
      )}
    </header>
  )
}
export const SearchBar = ({ text }) => (
  <div className="search">
    <Search size={19} />
    {text}
  </div>
)
export function useScan() {
  const { reset } = usePayment(),
    nav = useNavigate()
  return () => {
    reset()
    nav('/scan')
  }
}
export function Nav() {
  const nav = useNavigate(),
    scan = useScan()
  return (
    <nav>
      {c.home.nav.map(({ label, icon }, i) => (
        <button
          key={i}
          disabled={![0, 2].includes(i)}
          onClick={i === 2 ? scan : () => nav('/')}
          aria-label={label}
        >
          <Icon src={icon} />
          {i !== 2 && label}
        </button>
      ))}
    </nav>
  )
}
export function Receiver({ total = false }) {
  const { tx } = usePayment()
  return (
    <div className="receiver">
      <span className="avatar">
        {tx.name
          .split(/\s+/)
          .slice(0, 2)
          .map((w) => w[0])
          .join('')
          .toUpperCase()}
      </span>
      <div>
        <strong>{tx.name}</strong>
        <small>{tx.id}</small>
      </div>
      {total && <b>{money(tx.amount)}</b>}
    </div>
  )
}
export const History = () => (
  <div className="history">
    Show payment history <ChevronRight size={18} />
  </div>
)
