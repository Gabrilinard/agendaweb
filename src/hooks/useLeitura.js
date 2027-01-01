import { useEffect, useState } from 'react';
import { trechosDaTela } from '../utils/textoDaTela';

const sintese = window.speechSynthesis;

// Vozes que não são do aparelho mandam o texto para fora, e a tela pode ter dado de saúde.
const vozDoAparelho = () => {
  const vozes = sintese?.getVoices().filter(({ lang, localService }) => localService && /^pt/i.test(lang)) || [];
  return vozes.find(({ lang }) => /br$/i.test(lang)) || vozes[0];
};

const raizDaLeitura = () => document.querySelector('[aria-modal="true"]') || document.querySelector('main');

const useLeitura = () => {
  const [voz, setVoz] = useState(vozDoAparelho);
  const [lendo, setLendo] = useState(false);

  useEffect(() => {
    if (!sintese) return undefined;
    const atualizar = () => setVoz(vozDoAparelho());
    sintese.addEventListener?.('voiceschanged', atualizar);
    return () => {
      sintese.removeEventListener?.('voiceschanged', atualizar);
      sintese.cancel();
    };
  }, []);

  const parar = () => {
    sintese.cancel();
    setLendo(false);
  };

  const ler = () => {
    sintese.cancel();
    const falas = trechosDaTela(raizDaLeitura()).map((trecho) => {
      const fala = new SpeechSynthesisUtterance(trecho);
      fala.voice = voz;
      fala.lang = voz.lang;
      return fala;
    });
    if (!falas.length) return;
    falas.at(-1).onend = () => setLendo(false);
    falas.forEach((fala) => sintese.speak(fala));
    setLendo(true);
  };

  return { disponivel: Boolean(voz), lendo, alternar: lendo ? parar : ler };
};

export default useLeitura;
