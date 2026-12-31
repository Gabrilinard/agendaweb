import { descreverPeriodo } from '../../../../utils/agendaFechada';
import { formatarDataExibicao, formatarHorarioBrasil } from '../../../../utils/formatters';
import { AvisoConsultas, Aviso, BotaoSecundario, Periodo } from './style';

const PeriodoBloqueado = ({ bloqueio, onReabrir, onVerSolicitacoes }) => {
  const { motivo, consultas } = bloqueio;
  const titulo = `Agenda fechada ${descreverPeriodo(bloqueio)}`;

  return (
    <Periodo aria-label={titulo}>
      <div>
        <strong>{titulo}</strong>
        {motivo && <Aviso>{motivo}</Aviso>}
      </div>
      <BotaoSecundario type="button" $pequeno onClick={onReabrir}>Reabrir agenda</BotaoSecundario>

      {consultas.length > 0 && (
        <AvisoConsultas>
          <strong>
            {consultas.length === 1 ? 'Já existe 1 consulta nesse período.' : `Já existem ${consultas.length} consultas nesse período.`}
          </strong>
          <p>Fechar a agenda não cancela o que já foi marcado. Remarque ou cancele se você não for atender.</p>
          <ul>
            {consultas.map(({ id, nome, sobrenome, dia, horario }) => (
              <li key={id}>{nome} {sobrenome} · {formatarDataExibicao(dia)} às {formatarHorarioBrasil(horario)}</li>
            ))}
          </ul>
          <BotaoSecundario type="button" $pequeno onClick={onVerSolicitacoes}>Ver solicitações</BotaoSecundario>
        </AvisoConsultas>
      )}
    </Periodo>
  );
};

export default PeriodoBloqueado;
