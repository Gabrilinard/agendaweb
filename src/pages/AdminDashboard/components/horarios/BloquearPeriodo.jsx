import { useState } from 'react';
import { formatarDataBrasil } from '../../../../utils/formatters';
import useBloqueios from '../../hooks/useBloqueios';
import PeriodoBloqueado from './PeriodoBloqueado';
import { Aviso, BotaoPrincipal, Campo, Campos, FormularioBloqueio } from './style';

const VAZIO = { inicio: '', fim: '', motivo: '' };

const BloquearPeriodo = ({ onVerSolicitacoes }) => {
  const { bloqueios, fecharAgenda, reabrirAgenda } = useBloqueios();
  const [periodo, setPeriodo] = useState(VAZIO);
  const [enviando, setEnviando] = useState(false);
  const hoje = formatarDataBrasil(new Date());

  const mudar = (campo) => ({ target }) => setPeriodo((atual) => ({ ...atual, [campo]: target.value }));

  const enviar = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    if (await fecharAgenda(periodo)) setPeriodo(VAZIO);
    setEnviando(false);
  };

  return (
    <>
      <FormularioBloqueio onSubmit={enviar}>
        <Aviso>Vai tirar férias ou viajar? Feche a agenda: os pacientes veem as datas e não conseguem marcar nesses dias.</Aviso>
        <Campos>
          <Campo>
            Primeiro dia
            <input type="date" required min={hoje} value={periodo.inicio} onChange={mudar('inicio')} />
          </Campo>
          <Campo>
            Último dia
            <input type="date" required min={periodo.inicio || hoje} value={periodo.fim} onChange={mudar('fim')} />
          </Campo>
          <Campo>
            Motivo (opcional, só você vê)
            <input type="text" maxLength={150} placeholder="Ex: Férias" value={periodo.motivo} onChange={mudar('motivo')} />
          </Campo>
          <BotaoPrincipal type="submit" disabled={enviando}>Fechar agenda</BotaoPrincipal>
        </Campos>
      </FormularioBloqueio>

      {bloqueios.length > 0 && (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {bloqueios.map((bloqueio) => (
            <PeriodoBloqueado
              key={bloqueio.id}
              bloqueio={bloqueio}
              onReabrir={() => reabrirAgenda(bloqueio.id)}
              onVerSolicitacoes={onVerSolicitacoes}
            />
          ))}
        </ul>
      )}
    </>
  );
};

export default BloquearPeriodo;
