// O navegador dos testes não tem voz nem microfone: estas imitações guardam o que o site pediu.
export const imitarLeitura = (pagina, vozes) => pagina.addInitScript((lista) => {
  window.faladas = [];
  const sintese = {
    getVoices: () => lista,
    speak: (fala) => window.faladas.push({ texto: fala.text, voz: fala.voice.name }),
    cancel: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  Object.defineProperty(window, 'speechSynthesis', { value: sintese });
  window.SpeechSynthesisUtterance = class { constructor(texto) { this.text = texto; } };
}, vozes);

export const imitarDitado = (pagina, { situacao, fala }) => pagina.addInitScript(([resposta, texto]) => {
  window.ditados = [];
  class Imitacao {
    static available({ processLocally }) { return Promise.resolve(processLocally ? resposta : 'available'); }
    static install() { return Promise.resolve(true); }
    get processLocally() { return this.local; }
    set processLocally(valor) { this.local = valor; }
    start() {
      window.ditados.push({ lang: this.lang, processLocally: this.local });
      const resultado = Object.assign([{ transcript: texto }], { isFinal: true });
      setTimeout(() => this.onresult({ results: [resultado], resultIndex: 0 }), 50);
    }
    stop() { this.onend(); }
    abort() {}
  }
  window.SpeechRecognition = Imitacao;
  Object.defineProperty(navigator, 'userAgentData', { value: { brands: [{ brand: 'Google Chrome' }], mobile: false } });
}, [situacao, fala]);
