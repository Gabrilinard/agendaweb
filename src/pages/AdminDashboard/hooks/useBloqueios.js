import { useCallback, useEffect, useState } from 'react';
import { useNotification } from '../../../contexts/NotificationContext';
import { criarBloqueio, getBloqueios, removerBloqueio } from '../api';

const mensagemDe = (erro, padrao) => erro.response?.data?.error || padrao;

const useBloqueios = () => {
  const { success, error: showError } = useNotification();
  const [bloqueios, setBloqueios] = useState([]);

  const carregar = useCallback(async () => {
    try {
      const { data } = await getBloqueios();
      setBloqueios(data);
    } catch (erro) {
      showError(mensagemDe(erro, 'Erro ao buscar os períodos bloqueados.'));
    }
  }, []);

  useEffect(() => { carregar(); }, [carregar]);

  const fecharAgenda = async (periodo) => {
    try {
      await criarBloqueio(periodo);
    } catch (erro) {
      showError(mensagemDe(erro, 'Erro ao fechar a agenda.'));
      return false;
    }
    success('Agenda fechada nesse período. Os pacientes já veem o aviso.');
    await carregar();
    return true;
  };

  const reabrirAgenda = async (id) => {
    try {
      await removerBloqueio(id);
      success('Agenda reaberta nesse período.');
    } catch (erro) {
      showError(mensagemDe(erro, 'Erro ao reabrir a agenda.'));
    }
    await carregar();
  };

  return { bloqueios, fecharAgenda, reabrirAgenda };
};

export default useBloqueios;
