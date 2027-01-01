import useAbrirExame from '../../hooks/useAbrirExame';
import { BotaoDeTexto } from '../../pages/Formulario/style';
import { formatarDataExibicao } from '../../utils/formatters';
import ListaDeExames from './ListaDeExames';

const EscolherExames = ({ exames, escolhidos, onMudar }) => {
  const abrir = useAbrirExame();
  const alternar = (id) => onMudar(escolhidos.includes(id) ? escolhidos.filter((outro) => outro !== id) : [...escolhidos, id]);

  return (
    <ListaDeExames exames={exames}>
      {({ id, dataExame }, nome) => {
        const data = formatarDataExibicao(dataExame);
        return (
          <>
            <label>
              <input type="checkbox" checked={escolhidos.includes(id)} onChange={() => alternar(id)} aria-label={`${nome}, ${data}`} />
              {data}
            </label>
            <BotaoDeTexto type="button" onClick={() => abrir(id)} aria-label={`Ver ${nome}, ${data}`}>Ver</BotaoDeTexto>
          </>
        );
      }}
    </ListaDeExames>
  );
};

export default EscolherExames;
