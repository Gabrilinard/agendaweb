import { useEffect, useState } from 'react';
import { deleteExame, deleteExameDaConsulta, getExames, postExame } from '../api/exames';
import { ordenarExames } from '../utils/exames';

const useExames = () => {
  const [exames, setExames] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    getExames()
      .then(({ data }) => setExames(data))
      .catch(() => setFalhou(true))
      .finally(() => setCarregando(false));
  }, []);

  return {
    exames,
    carregando,
    falhou,
    guardar: async (dados) => {
      const { data } = await postExame(dados);
      setExames((atuais) => ordenarExames([...atuais, data]));
      return data;
    },
    apagar: async (id) => {
      await deleteExame(id);
      setExames((atuais) => atuais.filter((exame) => exame.id !== id));
    },
    pararDeCompartilhar: async (id, reservaId) => {
      await deleteExameDaConsulta(reservaId, id);
      setExames((atuais) => atuais.map((exame) => (exame.id === id
        ? { ...exame, compartilhadoCom: exame.compartilhadoCom.filter((consulta) => consulta.reservaId !== reservaId) }
        : exame)));
    },
  };
};

export default useExames;
