import { useEffect, useState } from 'react';
import { gerarHorarios, montarSemana } from '../../../utils/horariosSemana';

const useSemana = (dias, horarios) => {
  const [semana, setSemana] = useState(() => montarSemana(dias, horarios));

  const restaurar = () => setSemana(montarSemana(dias, horarios));
  useEffect(() => setSemana(montarSemana(dias, horarios)), [dias, horarios]);

  const atualizarDia = (dia, mudar) => setSemana((atual) => atual.map((linha) => (linha.dia === dia ? { ...linha, ...mudar(linha) } : linha)));

  return {
    semana,
    restaurar,
    alternarDia: (dia) => atualizarDia(dia, ({ ativo, horarios: lista, ...config }) => ({
      ativo: !ativo,
      horarios: !ativo && !lista.length ? gerarHorarios(config) : lista,
    })),
    mudarConfig: (dia, campos) => atualizarDia(dia, (linha) => ({ ...campos, horarios: gerarHorarios({ ...linha, ...campos }) })),
    removerHorario: (dia, hora) => atualizarDia(dia, ({ horarios: lista }) => ({ horarios: lista.filter((h) => h !== hora) })),
    adicionarHorario: (dia, hora) => atualizarDia(dia, ({ horarios: lista }) => ({ horarios: [...new Set([...lista, hora])].sort() })),
    copiarParaOutrosDias: (origem) => setSemana((atual) => {
      const modelo = atual.find(({ dia }) => dia === origem);
      return atual.map((linha) => (linha.ativo ? { ...modelo, dia: linha.dia, horarios: [...modelo.horarios] } : linha));
    }),
  };
};

export default useSemana;
