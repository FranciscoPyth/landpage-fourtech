import { activarMovimiento, quiereQuieto } from './movimiento';

const sistemaQuieto = (matches: boolean) => {
  window.matchMedia = ((media: string) => ({ matches: matches && media.includes('reduce'), media })) as never;
};
beforeEach(() => localStorage.clear());

describe('quiereQuieto', () => {
  it('respeta el "reducir movimiento" del sistema', () => {
    sistemaQuieto(true);
    expect(quiereQuieto()).toBe(true);
    sistemaQuieto(false);
    expect(quiereQuieto()).toBe(false);
  });
  it('si la persona activó la animación, la recuerda aunque el sistema pida quietud', () => {
    sistemaQuieto(true);
    activarMovimiento();
    expect(quiereQuieto()).toBe(false);
  });
  it('si el navegador no deja guardar, no rompe la página', () => {
    sistemaQuieto(true);
    const leer = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('bloqueado'); });
    const guardar = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('bloqueado'); });
    expect(() => activarMovimiento()).not.toThrow();
    expect(quiereQuieto()).toBe(true);
    leer.mockRestore();
    guardar.mockRestore();
  });
});
