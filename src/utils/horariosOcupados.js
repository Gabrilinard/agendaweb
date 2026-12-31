import { formatarDataBrasil, formatarHorarioBrasil } from './formatters';

const mesmoHorario = (a, b) => (
  formatarDataBrasil(a.dia) === formatarDataBrasil(b.dia) && formatarHorarioBrasil(a.horario) === formatarHorarioBrasil(b.horario)
);

// A API manda só dia e hora das consultas confirmadas, inclusive as minhas: as minhas já estão na lista, com o id.
export const comHorariosOcupados = (minhasReservas, ocupados) => {
  const minhas = minhasReservas || [];
  const deOutros = (ocupados || []).filter((ocupado) => (
    !minhas.some((minha) => minha.status === 'confirmado' && mesmoHorario(minha, ocupado))
  ));
  return [...minhas, ...deOutros.map((ocupado) => ({ ...ocupado, status: 'confirmado' }))];
};
