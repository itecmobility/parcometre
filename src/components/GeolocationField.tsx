import { useState } from 'react'

interface Props {
  latitude: number | null
  longitude: number | null
  onChange: (lat: number | null, lng: number | null) => void
}

export function GeolocationField({ latitude, longitude, onChange }: Props) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')

  function capturer() {
    if (!navigator.geolocation) {
      setStatus('error')
      return
    }
    setStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange(pos.coords.latitude, pos.coords.longitude)
        setStatus('idle')
      },
      () => setStatus('error'),
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  return (
    <div className="geo-field">
      <button type="button" onClick={capturer} disabled={status === 'loading'}>
        {status === 'loading' ? 'Localisation…' : 'Capturer la position GPS'}
      </button>
      {latitude !== null && longitude !== null && (
        <span className="geo-value">
          {latitude.toFixed(6)}, {longitude.toFixed(6)}
        </span>
      )}
      {status === 'error' && <span className="geo-error">Position indisponible</span>}
    </div>
  )
}
