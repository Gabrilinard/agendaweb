import { useState } from 'react';
import { Aviso, BotaoSecundario, Campo, Campos, Horario, Horarios, Linha, Marcador } from './style';

const DURACOES = [15, 20, 30, 40, 45, 50, 60, 90, 120];

const LinhaDoDia = ({ linha, onAlternar, onConfigurar, onRemover, onAdicionar, onCopiar }) => {
  const [novoHorario, setNovoHorario] = useState('');
  const { dia, ativo, inicio, fim, duracao, almoco, almocoInicio, almocoFim, horarios } = linha;
  const duracoes = DURACOES.includes(duracao) ? DURACOES : [...DURACOES, duracao].sort((a, b) => a - b);

  const adicionar = () => {
    if (!novoHorario) return;
    onAdicionar(novoHorario);
    setNovoHorario('');
  };

  const campoDeHora = (rotulo, campo, valor) => (
    <Campo>
      {rotulo}
      <input type="time" value={valor} onChange={(e) => onConfigurar({ [campo]: e.target.value })} />
    </Campo>
  );

  return (
    <Linha aria-label={dia}>
      <Marcador $dia>
        <input type="checkbox" role="switch" checked={ativo} onChange={onAlternar} />
        {dia}
      </Marcador>

      {ativo ? (
        <div>
          <Campos>
            {campoDeHora('Início', 'inicio', inicio)}
            {campoDeHora('Fim', 'fim', fim)}
            <Campo>
              Duração
              <select value={duracao} onChange={(e) => onConfigurar({ duracao: Number(e.target.value) })}>
                {duracoes.map((minutos) => <option key={minutos} value={minutos}>{minutos} min</option>)}
              </select>
            </Campo>
            <Marcador>
              <input type="checkbox" checked={almoco} onChange={(e) => onConfigurar({ almoco: e.target.checked })} />
              Pausa para almoço
            </Marcador>
            {almoco && campoDeHora('Almoço começa', 'almocoInicio', almocoInicio)}
            {almoco && campoDeHora('Almoço termina', 'almocoFim', almocoFim)}
          </Campos>

          <Horarios>
            {horarios.map((hora) => (
              <Horario key={hora}>
                {hora}
                <button type="button" aria-label={`Remover ${hora}`} onClick={() => onRemover(hora)}>×</button>
              </Horario>
            ))}
            {!horarios.length && <Aviso>Nenhum horário com essa configuração.</Aviso>}
          </Horarios>

          <Campos style={{ marginTop: '12px' }}>
            <Campo>
              Horário extra
              <input type="time" value={novoHorario} onChange={(e) => setNovoHorario(e.target.value)} />
            </Campo>
            <BotaoSecundario type="button" $pequeno onClick={adicionar} disabled={!novoHorario}>+ Adicionar</BotaoSecundario>
            <BotaoSecundario type="button" $pequeno onClick={onCopiar}>Copiar para os outros dias ligados</BotaoSecundario>
          </Campos>
        </div>
      ) : <Aviso>Não atende neste dia</Aviso>}
    </Linha>
  );
};

export default LinhaDoDia;
