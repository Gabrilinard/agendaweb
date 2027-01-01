import { useEffect, useRef, useState } from 'react';

const Reconhecimento = window.SpeechRecognition || window.webkitSpeechRecognition;
// Sem processLocally, o navegador pode mandar o áudio para um servidor. Nesse caso o ditado não aparece.
const SO_NO_APARELHO = { langs: ['pt-BR'], processLocally: true };
// Outros navegadores feitos a partir do Chrome podem derrubar a aba só de receber a pergunta "available".
const { brands = [], mobile } = navigator.userAgentData || {};
const chromeDeComputador = !mobile && brands.some(({ brand }) => brand === 'Google Chrome');
const suportado = Boolean(chromeDeComputador && Reconhecimento?.available && 'processLocally' in Reconhecimento.prototype);

const ERROS = {
  'not-allowed': 'O navegador não liberou o microfone. Libere nas permissões do site e tente de novo.',
  'audio-capture': 'Não encontramos um microfone neste aparelho.',
  'no-speech': 'Não ouvimos nada. Tente falar mais perto do microfone.',
};
const NADA_ENTENDIDO = 'Não conseguimos entender a fala. Tente de novo ou continue digitando.';
const ERRO_GERAL = 'O ditado parou de funcionar. Você pode continuar digitando.';
const ERRO_AO_BAIXAR = 'Não conseguimos baixar o português para este navegador. Você pode continuar digitando.';

export const ESTADO = { PARADO: 'parado', BAIXANDO: 'baixando', OUVINDO: 'ouvindo' };

const useDitado = ({ aoOuvir, aoFalhar }) => {
  const [disponivel, setDisponivel] = useState(false);
  const [estado, setEstado] = useState(ESTADO.PARADO);
  const sessao = useRef(null);
  const montado = useRef(false);
  const retornos = useRef({});
  useEffect(() => { retornos.current = { aoOuvir, aoFalhar }; });

  useEffect(() => {
    montado.current = true;
    if (suportado) {
      Reconhecimento.available(SO_NO_APARELHO)
        .then((situacao) => montado.current && setDisponivel(situacao !== 'unavailable'))
        .catch(() => {});
    }
    return () => {
      montado.current = false;
      sessao.current?.abort();
    };
  }, []);

  const falhar = (mensagem) => {
    setEstado(ESTADO.PARADO);
    retornos.current.aoFalhar(mensagem);
  };

  const ouvir = () => {
    const reconhecimento = new Reconhecimento();
    let avisar = true;
    Object.assign(reconhecimento, { lang: 'pt-BR', processLocally: true, continuous: true, interimResults: false });
    reconhecimento.onresult = ({ results, resultIndex }) => {
      const texto = [...results].slice(resultIndex).filter(({ isFinal }) => isFinal).map(([{ transcript }]) => transcript.trim()).join(' ');
      if (!texto) return;
      avisar = false;
      retornos.current.aoOuvir(texto);
    };
    reconhecimento.onerror = ({ error }) => {
      avisar = false;
      if (error !== 'aborted') falhar(ERROS[error] || ERRO_GERAL);
    };
    reconhecimento.onend = () => {
      if (!montado.current) return;
      if (avisar) falhar(NADA_ENTENDIDO);
      else setEstado(ESTADO.PARADO);
    };
    sessao.current = reconhecimento;
    reconhecimento.start();
    setEstado(ESTADO.OUVINDO);
  };

  const comecar = async () => {
    setEstado(ESTADO.BAIXANDO);
    try {
      const instalado = await Reconhecimento.install(SO_NO_APARELHO);
      if (!montado.current) return;
      if (instalado) ouvir();
      else falhar(ERRO_AO_BAIXAR);
    } catch {
      if (montado.current) falhar(ERRO_AO_BAIXAR);
    }
  };

  return { disponivel, estado, alternar: estado === ESTADO.OUVINDO ? () => sessao.current.stop() : comecar };
};

export default useDitado;
