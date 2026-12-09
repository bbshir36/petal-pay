import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { usePayment } from './context/PaymentContext'
import { Home } from './pages/Home'
import { Scanner } from './pages/Scanner'
import { AmountEntry } from './pages/AmountEntry'
import { ThankYou } from './pages/ThankYou'
export default function Pages() {
  const { tx } = usePayment()
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/scan" element={<Scanner />} />
      {['/amount', '/payment'].map((path) => (
        <Route
          key={path}
          path={path}
          element={
            tx.original && (path === '/amount' || Number(tx.amount) > 0) ? (
              <AmountEntry selection={path === '/payment'} />
            ) : (
              <Navigate replace to="/" />
            )
          }
        />
      ))}
      <Route
        path="/thanks"
        element={tx.completed ? <ThankYou /> : <Navigate replace to="/" />}
      />
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  )
}
