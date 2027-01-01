import { FISIOTERAPIA } from './fisioterapia';
import { FONOAUDIOLOGIA } from './fonoaudiologia';
import { MEDICO } from './medico';
import { NUTRICAO } from './nutricao';
import { ODONTOLOGIA } from './odontologia';
import { PSICOLOGIA } from './psicologia';

// As seções sem "opcional" são o básico; as outras ficam em "Contar mais".
export const FORMULARIOS = {
  medico: MEDICO,
  fisioterapeuta: FISIOTERAPIA,
  fonoaudiologo: FONOAUDIOLOGIA,
  nutricionista: NUTRICAO,
  dentista: ODONTOLOGIA,
  psicologo: PSICOLOGIA,
};
