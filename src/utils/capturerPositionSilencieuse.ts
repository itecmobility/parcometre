/** Capture la position GPS sans bloquer ni afficher d'UI ; renvoie null si indisponible/refusée. */
export function capturerPositionSilencieuse(timeoutMs = 8000): Promise<{ latitude: number; longitude: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null)
      return
    }
    let reglee = false
    const filetDeSecurite = setTimeout(() => {
      if (!reglee) {
        reglee = true
        resolve(null)
      }
    }, timeoutMs + 1000)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (reglee) return
        reglee = true
        clearTimeout(filetDeSecurite)
        resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude })
      },
      () => {
        if (reglee) return
        reglee = true
        clearTimeout(filetDeSecurite)
        resolve(null)
      },
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 300000 },
    )
  })
}
