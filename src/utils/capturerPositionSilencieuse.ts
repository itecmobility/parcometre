/** Capture la position GPS sans bloquer ni afficher d'UI ; renvoie null si indisponible/refusée. */
export function capturerPositionSilencieuse(timeoutMs = 4000): Promise<{ latitude: number; longitude: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null)
      return
    }
    const minuteur = setTimeout(() => resolve(null), timeoutMs)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(minuteur)
        resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude })
      },
      () => {
        clearTimeout(minuteur)
        resolve(null)
      },
      { enableHighAccuracy: true, timeout: timeoutMs },
    )
  })
}
