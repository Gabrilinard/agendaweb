import { useCallback, useEffect, useState } from 'react';
import { getCandidatos, notificarVaga } from '../api';

const INTERVALO_MS = 20000;

const useCandidatos = (vaga, profissionalId) => {
  const { id, usuario_id: quemLiberou, horario, horarioFinal } = vaga;
  const dia = String(vaga.dia).split('T')[0];
  const [candidatos, setCandidatos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [falhou, setFalhou] = useState(false);

  const carregar = useCallback(async () => {
    try {
      const { data } = await getCandidatos(profissionalId, dia, quemLiberou, id);
      setCandidatos(data);
      setFalhou(false);
    } catch {
      setFalhou(true);
    } finally {
      setCarregando(false);
    }
  }, [profissionalId, dia, quemLiberou, id]);

  useEffect(() => {
    carregar();
    const intervalo = setInterval(carregar, INTERVALO_MS);
    return () => clearInterval(intervalo);
  }, [carregar]);

  const oferecerA = async (escolhidos) => {
    const envios = await Promise.allSettled(escolhidos.map((candidato) => notificarVaga({
      profissional_id: profissionalId,
      reserva_liberada_id: id,
      dia,
      horario,
      horarioFinal,
      usuario_notificado_id: candidato.usuario_id,
      reserva_candidato_id: candidato.reserva_id,
    })));
    await carregar();
    return envios.filter(({ status }) => status === 'fulfilled').length;
  };

  return { candidatos, carregando, falhou, carregar, oferecerA };
};

export default useCandidatos;
