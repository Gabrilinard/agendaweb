import { resumoDasRespostas } from '../../../utils/perguntas';
import { Resumo } from '../style';

const ResumoRespostas = ({ secoes, respostas }) => (
  <Resumo>
    {resumoDasRespostas(secoes, respostas).map(({ id, rotulo, resposta }) => (
      <div key={id}>
        <dt>{rotulo}</dt>
        <dd>{resposta}</dd>
      </div>
    ))}
  </Resumo>
);

export default ResumoRespostas;
