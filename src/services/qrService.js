import jsQR from 'jsqr'
export function parseUpi(raw) {
  const url = new URL(raw)
  if (
    url.protocol !== 'upi:' ||
    url.host !== 'pay' ||
    !['', '/'].includes(url.pathname) ||
    url.username ||
    url.password
  )
    throw Error('Scan a UPI payment QR.')
  const p = Object.fromEntries(
    ['pa', 'pn', 'am', 'cu', 'tn', 'tr', 'mc'].map((k) => [
      k,
      url.searchParams.get(k) || '',
    ]),
  )
  if (!/^[^\s@]+@[^\s@]+$/.test(p.pa))
    throw Error('The QR has no valid recipient address.')
  if (p.cu && p.cu.toUpperCase() !== 'INR')
    throw Error('Only INR demo amounts are supported.')
  return { ...p, raw }
}
export function decode(image, x, y, w, h) {
  const scale = Math.min(1, 1200 / Math.max(w, h))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(w * scale))
  canvas.height = Math.max(1, Math.round(h * scale))
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(image, x, y, w, h, 0, 0, canvas.width, canvas.height)
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height)
  return jsQR(data.data, data.width, data.height)?.data
}
