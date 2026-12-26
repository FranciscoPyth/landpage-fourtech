const CLAVE = 'fourtech-animacion';

/**
 * La página arranca animada para todos: muchas computadoras de negocios tienen las animaciones apagadas sin que
 * nadie lo haya pedido. Queda quieta solo si la persona lo eligió acá.
 */
export function quiereQuieto(): boolean {
  try {
    return localStorage.getItem(CLAVE) === 'no';
  } catch {
    return false; // Navegador sin almacenamiento.
  }
}

/** A quien apagó las animaciones del sistema (a veces porque marean) se le ofrece verla quieta. */
export const ofreceQuieto = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function guardarMovimiento(animada: boolean): void {
  try {
    localStorage.setItem(CLAVE, animada ? 'si' : 'no');
  } catch {
    // Vale para esta visita, pero no se recuerda.
  }
}
