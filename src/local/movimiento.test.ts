import { guardarMovimiento, ofreceQuieto, quiereQuieto } from './movimiento';

const sistemaQuieto = (matches: boolean) => {
  window.matchMedia = ((media: string) => ({ matches: matches && media.includes('reduce'), media })) as never;
};
beforeEach(() => localStorage.clear());

describe('movimiento', () => {
  it('arranca animada para todos, también si el sistema tiene las animaciones apagadas', () => {
    sistemaQuieto(true);
    expect(quiereQuieto()).toBe(false);
  });
  it('a quien las tiene apagadas le ofrece verla quieta; al resto no', () => {
    sistemaQuieto(true);
    expect(ofreceQuieto()).toBe(true);
    sistemaQuieto(false);
    expect(ofreceQuieto()).toBe(false);
  });
  it('recuerda lo que eligió la persona, para los dos lados', () => {
    sistemaQuieto(true);
    guardarMovimiento(false);
    expect(quiereQuieto()).toBe(true);
    guardarMovimiento(true);
    expect(quiereQuieto()).toBe(false);
  });
  it('si el navegador no deja guardar, no rompe la página', () => {
    const leer = jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('bloqueado'); });
    const guardar = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('bloqueado'); });
    expect(() => guardarMovimiento(false)).not.toThrow();
    expect(quiereQuieto()).toBe(false);
    leer.mockRestore();
    guardar.mockRestore();
  });
});
