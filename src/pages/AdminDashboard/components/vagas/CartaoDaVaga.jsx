import { Bell, Calendar, Check, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { motivoDaSugestao } from '../../../../utils/motivoDaSugestao';
import useCandidatos from '../../hooks/useCandidatos';
import { Atualizar, Candidato, Candidatos, Cartao, Esperando, Nota, Oferecer, Rodape, Topo, Urgencia } from './style';

const pacientes = (quantos) => `${quantos} ${quantos === 1 ? 'paciente' : 'pacientes'}`;

const textoDoRodape = (marcados, esperando) => {
  if (marcados) return `${pacientes(marcados)} ${marcados === 1 ? 'vai' : 'vão'} receber o aviso. Quem aceitar primeiro fica com o horário.`;
  if (esperando) return `Esperando a resposta de ${pacientes(esperando)}.`;
  return 'Marque pelo menos um paciente.';
};

const CartaoDaVaga = ({ vaga, profissionalId, formatarDataExibicao, formatarHorarioBrasil, success, showError }) => {
  const { candidatos, carregando, falhou, carregar, oferecerA } = useCandidatos(vaga, profissionalId);
  const [desmarcados, setDesmarcados] = useState([]);
  const [enviando, setEnviando] = useState(false);

  const livres = candidatos.filter(({ notificado }) => !notificado);
  const marcados = livres.filter(({ usuario_id: id }) => !desmarcados.includes(id));
  const esperando = candidatos.length - livres.length;

  const alternar = (id) => setDesmarcados((atuais) => (
    atuais.includes(id) ? atuais.filter((outro) => outro !== id) : [...atuais, id]
  ));

  const oferecer = async () => {
    setEnviando(true);
    const enviados = await oferecerA(marcados);
    setEnviando(false);
    if (enviados === marcados.length) success(`Horário oferecido a ${pacientes(enviados)}!`);
    else showError(`Só ${enviados} de ${marcados.length} avisos foram enviados. Tente de novo.`);
  };

  return (
    <Cartao aria-label={`Vaga de ${formatarDataExibicao(vaga.dia)} às ${formatarHorarioBrasil(vaga.horario)}`}>
      <Topo>
        <Calendar size={22} color="#92400E" aria-hidden />
        <div>
          <h2>{formatarDataExibicao(vaga.dia)}, {formatarHorarioBrasil(vaga.horario)}</h2>
          <p>Liberado por: <strong>{vaga.nome} {vaga.sobrenome}</strong></p>
        </div>
        <Atualizar type="button" onClick={carregar}><RefreshCw size={12} aria-hidden /> Atualizar</Atualizar>
      </Topo>

      {falhou && <Nota role="alert">Não conseguimos buscar os pacientes. Clique em “Atualizar”.</Nota>}
      {carregando && <Nota>Buscando pacientes…</Nota>}
      {!carregando && !falhou && candidatos.length === 0 && (
        <Nota>Ninguém para sugerir agora. Sugerimos quem pediu urgência ou tem consulta com você depois deste dia. A lista se atualiza sozinha.</Nota>
      )}

      {candidatos.length > 0 && (
        <>
          <Candidatos aria-label="Pacientes sugeridos">
            {candidatos.map((candidato) => (
              <li key={candidato.usuario_id}>
                <Candidato $urgente={Boolean(candidato.is_urgente)}>
                  <input
                    type="checkbox"
                    checked={candidato.notificado || !desmarcados.includes(candidato.usuario_id)}
                    disabled={candidato.notificado || enviando}
                    onChange={() => alternar(candidato.usuario_id)}
                  />
                  <span>
                    <strong>{candidato.nome} {candidato.sobrenome}</strong>
                    {Boolean(candidato.is_urgente) && <Urgencia>Urgência</Urgencia>}
                    <small>{motivoDaSugestao(candidato, vaga.dia)}</small>
                  </span>
                  {candidato.notificado && <Esperando><Check size={12} aria-hidden /> Oferecido</Esperando>}
                </Candidato>
              </li>
            ))}
          </Candidatos>
          <Rodape>
            <Oferecer type="button" onClick={oferecer} disabled={enviando || marcados.length === 0}>
              <Bell size={16} aria-hidden /> {enviando ? 'Oferecendo…' : 'Oferecer este horário'}
            </Oferecer>
            <p>{textoDoRodape(marcados.length, esperando)}</p>
          </Rodape>
        </>
      )}
    </Cartao>
  );
};

export default CartaoDaVaga;
