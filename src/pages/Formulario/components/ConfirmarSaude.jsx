import { HeartPulse } from 'lucide-react';
import { formatarDataExibicao } from '../../../utils/formatters';
import { SAUDE } from '../hooks/usePreenchimento';
import { Escolha, Escolhas, Explicacao, SectionBlock, SectionTitle } from '../style';
import ResumoRespostas from './ResumoRespostas';

const OPCOES = [
  { valor: SAUDE.IGUAL, rotulo: 'Sim, continua igual' },
  { valor: SAUDE.MUDOU, rotulo: 'Mudou alguma coisa' },
];

const ConfirmarSaude = ({ secoes, respostas, atualizadoEm, escolha, onEscolher }) => (
  <SectionBlock role="group" aria-label="Sua saúde">
    <SectionTitle><HeartPulse size={16} /> Sua saúde: continua tudo igual?</SectionTitle>
    <Explicacao>Você guardou estas respostas em {formatarDataExibicao(new Date(atualizadoEm))}. Elas vão junto com este formulário.</Explicacao>
    {escolha !== SAUDE.MUDOU && <ResumoRespostas secoes={secoes} respostas={respostas} />}
    <Escolhas>
      {OPCOES.map(({ valor, rotulo }) => (
        <Escolha key={valor} type="button" aria-pressed={escolha === valor} onClick={() => onEscolher(valor)}>{rotulo}</Escolha>
      ))}
    </Escolhas>
  </SectionBlock>
);

export default ConfirmarSaude;
