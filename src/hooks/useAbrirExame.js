import { getLinkDoExame } from '../api/exames';
import { useNotification } from '../contexts/NotificationContext';

const useAbrirExame = () => {
  const { error: showError } = useNotification();

  return async (id) => {
    // A aba abre já no clique: depois de esperar a API, o navegador bloquearia.
    const aba = window.open('', '_blank');
    if (!aba) { showError('O navegador bloqueou a nova aba. Libere os pop-ups para ver o exame.'); return; }
    aba.opener = null;
    try {
      aba.location.href = await getLinkDoExame(id);
    } catch (erro) {
      aba.close();
      showError(erro.response?.data?.error || 'Erro ao abrir o exame.');
    }
  };
};

export default useAbrirExame;
