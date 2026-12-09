import React, { useLayoutEffect, useRef } from 'react'
import { X } from 'lucide-react'
export function Sheet({ title, close, disabled, children }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        if (!disabled) close()
      }}
    >
      <div className="sheetHead">
        <span>{title}</span>
        <button disabled={disabled} onClick={close} aria-label="Close sheet">
          <X />
        </button>
      </div>
      {children}
    </dialog>
  )
}
