/** specs/065: la base de Dexie se elige al cargar, así que cambiar de jugador recarga la página. Aparte para poder simularlo en pruebas. */
export function reloadApp(): void {
  window.location.reload()
}
