// Espelha backend/src/constants/statusReserva.js. Quem decide é o back; aqui é só para não
// mostrar botão que ele recusaria.
const ABERTAS = new Set(['pendente', 'aguardando_confirmacao_paciente', 'confirmado']);

export const estaAberta = (status) => ABERTAS.has(status);
export const foiCancelada = (status) => status === 'negado' || status === 'cancelado';
export const podeReabrir = (status) => estaAberta(status) || status === 'negado';
export const podeCancelar = (status) => estaAberta(status) || status === 'liberado';
export const podeMarcarPresenca = (status) =>
  podeCancelar(status) || status === 'expirado' || status === 'atendido' || status === 'ausente';
