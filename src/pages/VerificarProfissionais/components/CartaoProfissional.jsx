import { useState } from 'react';
import { CONSULTA_DO_CONSELHO } from '../consultas';
import { Acoes, Botao, Cartao, Dados, Motivo } from '../style';

const formatarCpf = (cpf) => String(cpf || '').replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4');
const ORIGENS = { cnes: 'Automática, pelo CNES', manual: 'Conferida por uma pessoa' };

const CartaoProfissional = ({ profissional, onDecidir }) => {
  const [recusando, setRecusando] = useState(false);
  const [motivo, setMotivo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { nome, sobrenome, categoria, tipoProfissional, numeroConselho, cpf, cidade, ufRegiao, situacaoRegistro, origemVerificacao, motivoRecusa } = profissional;
  const consulta = CONSULTA_DO_CONSELHO[categoria];

  const decidir = async (decisao) => {
    setEnviando(true);
    await onDecidir(profissional, decisao);
    setEnviando(false);
  };

  return (
    <Cartao>
      <h2>{nome} {sobrenome}</h2>
      <Dados>
        <dt>Profissão</dt><dd>{tipoProfissional}</dd>
        <dt>Registro</dt><dd>{numeroConselho || 'Não informado'}</dd>
        <dt>CPF</dt><dd>{formatarCpf(cpf)}</dd>
        <dt>Cidade</dt><dd>{[cidade, ufRegiao].filter(Boolean).join(' / ') || 'Não informada'}</dd>
        {origemVerificacao && <><dt>Verificação</dt><dd>{ORIGENS[origemVerificacao]}</dd></>}
        {motivoRecusa && <><dt>Motivo</dt><dd>{motivoRecusa}</dd></>}
      </Dados>
      {consulta
        ? <a href={consulta.url} target="_blank" rel="noreferrer">Conferir no site do {consulta.nome} (abre em outra aba)</a>
        : <span>Procure o site do conselho desta profissão para conferir.</span>}

      {recusando ? (
        <form onSubmit={(e) => { e.preventDefault(); decidir({ aprovado: false, motivo }); }}>
          <Motivo>
            O que o profissional precisa corrigir?
            <textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={255} required />
          </Motivo>
          <Acoes>
            <Botao type="submit" $tom="recusar" disabled={enviando || !motivo.trim()}>Enviar recusa</Botao>
            <Botao type="button" $tom="neutro" onClick={() => setRecusando(false)}>Voltar</Botao>
          </Acoes>
        </form>
      ) : (
        <Acoes>
          {situacaoRegistro !== 'verificado' && <Botao type="button" $tom="aprovar" disabled={enviando} onClick={() => decidir({ aprovado: true })}>Aprovar</Botao>}
          {situacaoRegistro !== 'recusado' && <Botao type="button" $tom="recusar" onClick={() => setRecusando(true)}>Recusar</Botao>}
        </Acoes>
      )}
    </Cartao>
  );
};

export default CartaoProfissional;
