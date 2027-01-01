import { useEffect, useState } from 'react';
import { deletePerfilSaude, getPerfilSaude, putPerfilSaude } from '../api/perfilSaude';

const usePerfilSaude = () => {
  const [perfil, setPerfil] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    getPerfilSaude()
      .then(({ data }) => setPerfil(data))
      .catch((erro) => console.error('Erro ao buscar o perfil de saúde:', erro))
      .finally(() => setCarregando(false));
  }, []);

  return {
    perfil,
    carregando,
    guardar: async (respostas) => setPerfil((await putPerfilSaude(respostas)).data),
    apagar: async () => {
      await deletePerfilSaude();
      setPerfil(null);
    },
  };
};

export default usePerfilSaude;
