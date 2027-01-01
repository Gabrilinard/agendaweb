import { useState } from 'react';
import { NENHUMA } from '../../../utils/perguntas';

const alternar = (marcadas = [], opcao) => {
  if (marcadas.includes(opcao)) return marcadas.filter((marcada) => marcada !== opcao);
  if (opcao === NENHUMA) return [NENHUMA];
  return [...marcadas.filter((marcada) => marcada !== NENHUMA), opcao];
};

const useRespostas = (iniciais = {}) => {
  const [respostas, setRespostas] = useState(iniciais);

  return {
    respostas,
    setRespostas,
    responder: (id, valor) => setRespostas((atuais) => ({ ...atuais, [id]: valor })),
    marcar: (id, opcao) => setRespostas((atuais) => ({ ...atuais, [id]: alternar(atuais[id], opcao) })),
  };
};

export default useRespostas;
