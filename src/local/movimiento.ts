const CLAVE = 'fourtech-animacion';

/** El sistema pide menos movimiento y la persona no activó la animación desde la página. */
export function quiereQuieto(): boolean {
  let activada = false;
  try {
    activada = localStorage.getItem(CLAVE) === 'si';
  } catch {
    // Navegador sin almacenamiento: vale lo que diga el sistema.
  }
  return !activada && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function activarMovimiento(): void {
  try {
    localStorage.setItem(CLAVE, 'si');
  } catch {
    // Se activa igual en esta visita, pero no se recuerda.
  }
}
