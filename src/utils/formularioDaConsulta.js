import { estaAberta } from './statusReserva';

// Consulta urgente não exige formulário, então não cobramos um que falte.
export const situacaoDoFormulario = ({ formulario_preenchido: preenchido, status, is_urgente: urgente }) => {
  if (preenchido) return 'preenchido';
  return estaAberta(status) && Number(urgente) !== 1 ? 'pendente' : null;
};
