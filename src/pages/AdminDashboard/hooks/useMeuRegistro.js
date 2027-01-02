import { useCallback, useEffect, useState } from 'react';
import { getMeuRegistro, putMeuRegistro } from '../../../api/registroProfissional';

const useMeuRegistro = (usuarioId) => {
  const [registro, setRegistro] = useState(null);

  useEffect(() => {
    if (!usuarioId) return;
    getMeuRegistro().then(({ data }) => setRegistro(data)).catch(() => {});
  }, [usuarioId]);

  const corrigir = useCallback(async (numero) => {
    const { data } = await putMeuRegistro(numero);
    setRegistro(data);
    return data;
  }, []);

  return { registro, corrigir };
};

export default useMeuRegistro;
