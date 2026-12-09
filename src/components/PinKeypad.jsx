import React from 'react'
import { Delete } from 'lucide-react'
export function PinKeypad({ onKey, disabled = false, amount = false }) {
  return (
    <div className={'keys ' + (amount ? 'amountKeys' : 'pinKeys')}>
      {[1, 2, 3, 4, 5, 6, 7, 8, 9, amount ? '.' : '', 0, 'erase'].map((key) =>
        key === '' ? (
          <span key="blank" />
        ) : (
          <button
            key={key}
            type="button"
            disabled={disabled}
            aria-label={key === 'erase' ? 'Backspace' : String(key)}
            onClick={() => onKey(String(key))}
          >
            {key === 'erase' ? <Delete /> : key}
          </button>
        ),
      )}
    </div>
  )
}
