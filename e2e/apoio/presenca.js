import { JWT_SECRET, pacoteDaApi } from '../ambiente.js';

// O mesmo link que vai no e-mail. O aviso só sai de 5 em 5 minutos, tempo demais para um teste esperar.
export const linkDePresenca = ({ id, dia, horario }, segundos = 3600) => {
  const token = pacoteDaApi('jsonwebtoken').sign({ reserva: id, dia, horario }, `${JWT_SECRET}:presenca`, { expiresIn: segundos });
  return `/confirmar-presenca?token=${token}`;
};
