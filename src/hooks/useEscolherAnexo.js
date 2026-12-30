import { useNotification } from '../contexts/NotificationContext';
import { erroNoAnexo } from '../utils/anexo';

const useEscolherAnexo = (setArquivo) => {
  const { error: showError } = useNotification();

  return (arquivo) => {
    const erro = arquivo && erroNoAnexo(arquivo);
    if (erro) showError(erro);
    else setArquivo(arquivo ?? null);
  };
};

export default useEscolherAnexo;
