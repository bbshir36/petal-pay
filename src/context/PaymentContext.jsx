import React, { createContext, useContext, useState } from 'react'
import { config } from '../config/appConfig'
const Context = createContext(null)
export const usePayment = () => useContext(Context)
const fresh = () => ({
  original: null,
  name: config.receiver.name,
  id: config.receiver.id,
  amount: '',
  message: '',
  method: config.accounts.selected,
  status: 'draft',
  completed: null,
  internalId: null,
})
export function PaymentProvider({ children }) {
  const [tx, set] = useState(fresh)
  return (
    <Context.Provider
      value={{
        tx,
        patch: (values) => set((old) => ({ ...old, ...values })),
        reset: () => set(fresh()),
      }}
    >
      {children}
    </Context.Provider>
  )
}
