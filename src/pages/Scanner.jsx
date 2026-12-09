import React, { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { config as c } from '../config/appConfig'
import { usePayment } from '../context/PaymentContext'
import { parseUpi, decode } from '../services/qrService'
import { Icon, Badge, SearchBar } from '../components/Layout'
import { Sheet } from '../components/Sheet'
export function Scanner() {
  const nav = useNavigate(),
    { patch, reset } = usePayment()
  const video = useRef(null),
    frame = useRef(null),
    file = useRef(null),
    stream = useRef(null),
    alive = useRef(false),
    found = useRef(false)
  const [qr, setQr] = useState(null),
    [msg, setMsg] = useState(''),
    [retry, again] = useState(0),
    [torch, setTorch] = useState(false),
    [lit, setLit] = useState(false)
  const [name, setName] = useState(c.receiver.name),
    [id, setId] = useState(c.receiver.id)
  function stop() {
    stream.current?.getTracks().forEach((t) => t.stop())
    stream.current = null
    if (video.current) video.current.srcObject = null
  }
  function accept(raw) {
    if (!alive.current || found.current) return
    try {
      const parsed = parseUpi(raw)
      found.current = true
      stop()
      setTorch(false)
      setQr(parsed)
      setMsg('')
    } catch (e) {
      stop()
      setTorch(false)
      setMsg(
        e instanceof TypeError
          ? 'This image does not contain a supported UPI link.'
          : e.message,
      )
    }
  }
  useEffect(() => {
    alive.current = true
    found.current = false
    reset()
    setLit(false)
    setTorch(false)
    setMsg('')
    let stale = false,
      timer
    async function start() {
      try {
        const media = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        })
        if (stale || found.current) {
          media.getTracks().forEach((t) => t.stop())
          return
        }
        stream.current = media
        const v = video.current
        v.srcObject = media
        await v.play()
        if (stale || found.current) return
        setTorch(Boolean(media.getVideoTracks()[0].getCapabilities?.().torch))
        timer = setInterval(() => {
          if (!stream.current || document.hidden || v.readyState < 2) return
          const view = v.getBoundingClientRect(),
            box = frame.current.getBoundingClientRect()
          const scale = Math.max(
            view.width / v.videoWidth,
            view.height / v.videoHeight,
          )
          const x =
            (box.left - view.left + (v.videoWidth * scale - view.width) / 2) /
            scale
          const y =
            (box.top - view.top + (v.videoHeight * scale - view.height) / 2) /
            scale
          const raw = decode(v, x, y, box.width / scale, box.height / scale)
          if (raw) accept(raw)
        }, 180)
      } catch {
        if (!stale && !found.current) {
          stop()
          setMsg(
            'Camera unavailable. Allow camera access or choose a QR photo.',
          )
        }
      }
    }
    void start()
    return () => {
      stale = true
      alive.current = false
      clearInterval(timer)
      stop()
    }
  }, [retry])
  async function photo(e) {
    const selected = e.target.files?.[0]
    e.target.value = ''
    if (!selected) return
    const url = URL.createObjectURL(selected)
    try {
      const img = new Image()
      img.src = url
      await img.decode()
      const raw = decode(img, 0, 0, img.width, img.height)
      if (!raw) throw Error()
      accept(raw)
    } catch {
      if (alive.current) setMsg('No readable QR found. Choose another photo.')
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  async function flash() {
    try {
      await stream.current
        .getVideoTracks()[0]
        .applyConstraints({ advanced: [{ torch: !lit }] })
      setLit(!lit)
    } catch {
      setTorch(false)
      setMsg('Torch unavailable on this device.')
    }
  }
  const restart = () => {
    setQr(null)
    again((n) => n + 1)
  }
  return (
    <main className="scanner">
      <video ref={video} muted playsInline />
      <div className="scanTop">
        <button aria-label="Back" onClick={() => nav('/')}>
          <ArrowLeft />
        </button>
        <Badge />
      </div>
      <div className="scanCenter">
        <strong>{c.scanner.instruction}</strong>
        <div className="frame" ref={frame}>
          {[0, 1, 2, 3].map((i) => (
            <i key={i} />
          ))}
        </div>
        <div className="cameraActions">
          <button onClick={() => file.current.click()}>
            <Icon src={c.scanner.photos} />
            Photos
          </button>
          <button disabled={!torch} aria-pressed={lit} onClick={flash}>
            <Icon src={c.scanner.torch} />
            Flashlight
          </button>
        </div>
        <input
          ref={file}
          type="file"
          accept="image/*"
          hidden
          onChange={photo}
        />
      </div>
      <div className="scanFoot">
        {msg && (
          <div role="status">
            {msg} <button onClick={restart}>Retry</button>
          </div>
        )}
        <SearchBar text={c.scanner.search} />
      </div>
      {qr && (
        <Sheet title="Confirm demo receiver" close={restart}>
          <Badge />
          <details open>
            <summary>Scanned QR details</summary>
            {Object.entries(qr)
              .filter(([k, v]) => k !== 'raw' && v)
              .map(([k, v]) => (
                <small key={k}>
                  {k} · {v}
                </small>
              ))}
          </details>
          <label>
            Demo display name
            <input
              value={name}
              maxLength={60}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Demo display UPI ID
            <input
              value={id}
              maxLength={90}
              onChange={(e) => setId(e.target.value)}
            />
          </label>
          <button
            className="primary"
            disabled={!name.trim() || !id.trim()}
            onClick={() => {
              patch({
                original: qr,
                name: name.trim(),
                id: id.trim(),
                amount: /^\d{1,9}(\.\d{1,2})?$/.test(qr.am)
                  ? String(Number(qr.am))
                  : '',
              })
              nav('/amount', { replace: true })
            }}
          >
            Continue
          </button>
        </Sheet>
      )}
    </main>
  )
}
