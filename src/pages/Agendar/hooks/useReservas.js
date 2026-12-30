import { useState, useEffect, useCallback } from 'react';
import { agendarService } from '../services/api';

export const useReservas = (user, profissionalId) => {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchReservas = useCallback(async () => {
    if (!user || !user.id) return;

    try {
      setLoading(true);

      const response = profissionalId
        ? await agendarService.getReservasUsuarioProfissional(user.id, profissionalId)
        : await agendarService.getReservasUsuario(user.id);

      setReservas(response.data);
    } catch (err) {
      console.error('Erro ao buscar reservas:', err);
    } finally {
      setLoading(false);
    }
  }, [user, profissionalId]);

  useEffect(() => {
    fetchReservas();
  }, [fetchReservas]);

  return { reservas, fetchReservas, loading };
};
