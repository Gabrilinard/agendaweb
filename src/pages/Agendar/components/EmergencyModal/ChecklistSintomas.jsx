import { SINTOMAS_ALERTA } from '../../../../utils/sintomasAlerta';
import { Continuar, Etapa, Lista, Sintoma, Texto, Titulo, Voltar } from './style';

const ChecklistSintomas = ({ onMarcar, onNenhum, onFechar }) => (
  <Etapa>
    <Titulo>Você tem algum destes sintomas agora?</Titulo>
    <Texto>Se tiver, toque nele. Se a urgência for de outra pessoa, responda por ela.</Texto>
    <Lista>
      {SINTOMAS_ALERTA.map(({ id, texto }) => (
        <li key={id}>
          <Sintoma type="button" onClick={() => onMarcar(id)}>{texto}</Sintoma>
        </li>
      ))}
    </Lista>
    <Continuar type="button" onClick={onNenhum}>Não tenho nenhum destes sintomas</Continuar>
    <Voltar type="button" onClick={onFechar}>← Voltar</Voltar>
  </Etapa>
);

export default ChecklistSintomas;
