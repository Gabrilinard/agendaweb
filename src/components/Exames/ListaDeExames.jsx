import { agruparExames, nomeDoExame } from '../../utils/exames';
import { Grupo, Item, Itens, NomeDoGrupo } from './style';

const ListaDeExames = ({ exames, children }) => agruparExames(exames).map((grupo) => (
  <Grupo key={grupo.nome}>
    <NomeDoGrupo>{grupo.nome}</NomeDoGrupo>
    <Itens>
      {grupo.exames.map((exame) => (
        <Item key={exame.id}>{children(exame, nomeDoExame(exame))}</Item>
      ))}
    </Itens>
  </Grupo>
));

export default ListaDeExames;
