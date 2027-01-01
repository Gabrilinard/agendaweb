import { ArrowDown, ArrowUp, Siren } from 'lucide-react';

// Os mesmos níveis que a API aceita, em services/prioridade.js.
export const NIVEIS_DE_PRIORIDADE = {
  leve: { rotulo: 'Leve', icone: ArrowDown, fundo: '#DCFCE7', cor: '#166534' },
  importante: { rotulo: 'Importante', icone: ArrowUp, fundo: '#FDE68A', cor: '#713F12' },
  extrema: { rotulo: 'Extrema urgência', icone: Siren, fundo: '#B91C1C', cor: '#FFFFFF' },
};

// Sem prioridade vem antes de leve: ninguém avaliou o caso ainda, e ele pode ser grave.
const ORDEM = ['extrema', 'importante', null, 'leve'];

const posicao = ({ prioridade }) => ORDEM.indexOf(prioridade ?? null);
const chegada = ({ created_at: criadaEm }) => (criadaEm ? new Date(criadaEm).getTime() : Number.MAX_SAFE_INTEGER);

export const ordenarPorPrioridade = (urgencias) => (
  [...urgencias].sort((a, b) => posicao(a) - posicao(b) || chegada(a) - chegada(b))
);
