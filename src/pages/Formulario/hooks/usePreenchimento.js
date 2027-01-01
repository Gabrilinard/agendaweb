import { useEffect, useState } from 'react';
import { obrigatoriasRespondidas, primeiroErro, somenteRespostasDe } from '../../../utils/perguntas';
import { apagarRascunho, apagarRascunhosVencidos, guardarRascunho, lerRascunho } from '../../../utils/rascunho';
import useRespostas from './useRespostas';

const ESPERA_PARA_GUARDAR_MS = 400;

export const SAUDE = { IGUAL: 'igual', MUDOU: 'mudou' };

// Junta o que já se sabe do paciente (perfil de saúde e rascunho) com o que ele responde agora.
const usePreenchimento = ({ secoes, perfil, chave }) => {
  const secoesDoPerfil = secoes.filter(({ doPerfil }) => doPerfil);
  const saudeGuardada = somenteRespostasDe(secoesDoPerfil, perfil?.respostas || {});
  const podeConfirmarSaude = Boolean(perfil) && obrigatoriasRespondidas(secoesDoPerfil, saudeGuardada);

  const [rascunho, setRascunho] = useState(() => lerRascunho(chave));
  const [saude, setSaude] = useState(rascunho?.saude || null);
  const { respostas, setRespostas, responder, marcar } = useRespostas({ ...saudeGuardada, ...rascunho?.respostas });
  const [mexeu, setMexeu] = useState(false);

  useEffect(() => { apagarRascunhosVencidos(); }, []);

  useEffect(() => {
    if (!mexeu) return undefined;
    const espera = setTimeout(() => guardarRascunho(chave, { respostas, saude }), ESPERA_PARA_GUARDAR_MS);
    return () => clearTimeout(espera);
  }, [chave, mexeu, respostas, saude]);

  const anotando = (acao) => (...dados) => {
    setMexeu(true);
    acao(...dados);
  };

  const confirmarSaude = (resposta) => {
    if (resposta === SAUDE.IGUAL) setRespostas((atuais) => ({ ...atuais, ...saudeGuardada }));
    setSaude(resposta);
  };

  const mostrarSaude = !podeConfirmarSaude || saude === SAUDE.MUDOU;
  const visiveis = secoes.filter(({ doPerfil }) => mostrarSaude || !doPerfil);
  const noBasico = ({ opcional, doPerfil }) => !opcional || (doPerfil && saude === SAUDE.MUDOU);

  return {
    respostas,
    saude,
    saudeGuardada,
    secoesDoPerfil,
    podeConfirmarSaude,
    mostrarSaude,
    basico: visiveis.filter(noBasico),
    complemento: visiveis.filter((secao) => !noBasico(secao)),
    recuperado: Boolean(rascunho),
    responder: anotando(responder),
    marcar: anotando(marcar),
    confirmarSaude: anotando(confirmarSaude),
    erro: () => (podeConfirmarSaude && !saude ? 'Responda se a sua saúde continua igual.' : primeiroErro(secoes, respostas)),
    esquecerRascunho: () => apagarRascunho(chave),
    recomecar: () => {
      apagarRascunho(chave);
      setRascunho(null);
      setMexeu(false);
      setSaude(null);
      setRespostas(saudeGuardada);
    },
  };
};

export default usePreenchimento;
