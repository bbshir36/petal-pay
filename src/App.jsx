import React from 'react'
import {
  createBrowserRouter,
  RouterProvider,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { PaymentProvider, usePayment } from './context/PaymentContext'
import { ProtectedRoute } from './components/ProtectedRoute'
const Pages = React.lazy(() => import('./Pages'))
const router = createBrowserRouter([
  {
    path: '*',
    element: (
      <AuthProvider>
        <ProtectedRoute>
          <PaymentProvider>
            <React.Suspense fallback={<p role="status">Opening sandbox…</p>}>
              <Pages />
            </React.Suspense>
          </PaymentProvider>
        </ProtectedRoute>
      </AuthProvider>
    ),
  },
])
export default function App() {
  return <RouterProvider router={router} />
}
