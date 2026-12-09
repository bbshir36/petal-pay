import React from 'react'
import { useAuth } from '../context/AuthContext'
import { LockScreen } from '../pages/LockScreen'
export function ProtectedRoute({ children }) {
  return useAuth().open ? children : <LockScreen />
}
