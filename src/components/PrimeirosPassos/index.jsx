import { Check, ChevronRight, Compass } from 'lucide-react';
import { useState } from 'react';
import { Acao, Abrir, Caixa, Cabecalho, Fechar, Item, Itens, Numero, Passo, Passos, Subtitulo } from './style';

const chaveDe = (pessoaId, perfil) => `primeirosPassos:${perfil}:${pessoaId}`;

const useGuiaAberto = (chave) => {
  const [aberto, setAberto] = useState(() => localStorage.getItem(chave) !== 'fechado');
  const mudar = (abrir) => {
    setAberto(abrir);
    if (abrir) localStorage.removeItem(chave);
    else localStorage.setItem(chave, 'fechado');
  };
  return [aberto, mudar];
};

const CompleteSeuPerfil = ({ itens, onCompletar }) => {
  const feitos = itens.filter(({ feito }) => feito).length;
  if (feitos === itens.length) return null;

  return (
    <>
      <Subtitulo>Complete seu perfil <span>{feitos} de {itens.length}</span></Subtitulo>
      <Itens>
        {itens.map(({ rotulo, feito, destino }) => (
          <li key={rotulo}>
            {feito
              ? <Item as="span" $feito><Check size={15} aria-hidden /> {rotulo} <small>(feito)</small></Item>
              : <Item type="button" onClick={() => onCompletar(destino)}><ChevronRight size={15} aria-hidden /> {rotulo}</Item>}
          </li>
        ))}
      </Itens>
    </>
  );
};

const PrimeirosPassos = ({ pessoaId, perfil, passos, itens, onIr, onCompletar, style }) => {
  const [aberto, setAberto] = useGuiaAberto(chaveDe(pessoaId, perfil));

  if (!aberto) {
    return (
      <div style={style}>
        <Abrir type="button" onClick={() => setAberto(true)}><Compass size={14} aria-hidden /> Ver os primeiros passos</Abrir>
      </div>
    );
  }

  return (
    <Caixa aria-label="Primeiros passos" style={style}>
      <Cabecalho>
        <h2>Primeiros passos</h2>
        <Fechar type="button" onClick={() => setAberto(false)}>Já entendi, esconder</Fechar>
      </Cabecalho>
      <Passos $quantos={passos.length}>
        {passos.map(({ titulo, texto, acao, destino }, indice) => (
          <Passo key={titulo}>
            <Numero aria-hidden>{indice + 1}</Numero>
            <div>
              <h3>{titulo}</h3>
              <p>{texto}</p>
              {acao && <Acao type="button" onClick={() => onIr(destino)}>{acao}</Acao>}
            </div>
          </Passo>
        ))}
      </Passos>
      {itens && <CompleteSeuPerfil itens={itens} onCompletar={onCompletar} />}
    </Caixa>
  );
};

export default PrimeirosPassos;
