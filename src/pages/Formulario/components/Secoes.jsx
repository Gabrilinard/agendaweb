import { Grid, SectionBlock, SectionTitle } from '../style';
import Pergunta from './Pergunta';

const Secoes = ({ secoes, respostas, onResponder, onMarcar }) => secoes.map(({ titulo, icone: Icone, perguntas }) => (
  <SectionBlock key={titulo}>
    <SectionTitle><Icone size={16} /> {titulo}</SectionTitle>
    <Grid>
      {perguntas.map((pergunta) => (
        <Pergunta key={pergunta.id} pergunta={pergunta} respostas={respostas} onResponder={onResponder} onMarcar={onMarcar} />
      ))}
    </Grid>
  </SectionBlock>
));

export default Secoes;
