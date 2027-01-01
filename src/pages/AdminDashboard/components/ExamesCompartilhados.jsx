import { useEffect, useState } from 'react';
import { getExamesDaConsulta } from '../../../api/exames';
import ListaDeExames from '../../../components/Exames/ListaDeExames';
import useAbrirExame from '../../../hooks/useAbrirExame';
import { formatarDataExibicao } from '../../../utils/formatters';
import { BotaoDeTexto } from '../../Formulario/style';

const ExamesCompartilhados = ({ reservaId }) => {
  const abrir = useAbrirExame();
  const [exames, setExames] = useState([]);
  const [falhou, setFalhou] = useState(false);

  useEffect(() => {
    let atual = true;
    getExamesDaConsulta(reservaId)
      .then(({ data }) => atual && setExames(data))
      .catch(() => atual && setFalhou(true));
    return () => { atual = false; };
  }, [reservaId]);

  if (falhou) return <p role="alert" style={{ color: '#B91C1C', fontSize: '13px' }}>Não conseguimos carregar os exames do paciente.</p>;
  if (!exames.length) return null;

  return (
    <section aria-label="Exames do paciente" style={{ marginBottom: '16px' }}>
      <h3 style={{ margin: '0 0 8px', fontSize: '13px', color: '#1B4D3E' }}>Exames que o paciente compartilhou</h3>
      <ListaDeExames exames={exames}>
        {({ id, dataExame }, nome) => {
          const data = formatarDataExibicao(dataExame);
          return (
            <>
              <span>{data}</span>
              <BotaoDeTexto type="button" onClick={() => abrir(id)} aria-label={`Ver ${nome}, ${data}`}>Ver</BotaoDeTexto>
            </>
          );
        }}
      </ListaDeExames>
    </section>
  );
};

export default ExamesCompartilhados;
