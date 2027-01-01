import { useState } from 'react';
import styled from 'styled-components';
import { NIVEIS_DE_PRIORIDADE } from '../../../utils/prioridade';
import { definirPrioridade } from '../api';

const Etiqueta = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 6px;
  background: ${({ $fundo }) => $fundo};
  color: ${({ $cor }) => $cor};
  font-family: 'Figtree', sans-serif;
  font-size: 11px;
  font-weight: 700;
`;

const Opcoes = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-family: 'Figtree', sans-serif;
  font-size: 13px;
  color: #444;

  strong { margin-right: 4px; }
`;

const Opcao = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border: 1.5px solid ${({ $ativa, $fundo }) => ($ativa ? $fundo : '#D6D5CE')};
  border-radius: 8px;
  background: ${({ $ativa, $fundo }) => ($ativa ? $fundo : 'white')};
  color: ${({ $ativa, $cor }) => ($ativa ? $cor : '#333')};
  font: inherit;
  font-weight: 700;
  cursor: pointer;

  &:disabled { cursor: wait; }
`;

const Tirar = styled.button`
  padding: 7px 4px;
  border: none;
  background: none;
  color: #555;
  font: inherit;
  text-decoration: underline;
  cursor: pointer;
`;

const Aviso = styled.p`
  margin: 8px 0 0;
  color: #991B1B;
  font-family: 'Figtree', sans-serif;
  font-size: 12.5px;
  font-weight: 600;
`;

export const EtiquetaPrioridade = ({ nivel }) => {
  const opcao = NIVEIS_DE_PRIORIDADE[nivel];
  if (!opcao) return null;
  const { rotulo, icone: Icone, fundo, cor } = opcao;
  return <Etiqueta $fundo={fundo} $cor={cor}><Icone size={12} aria-hidden /> {rotulo}</Etiqueta>;
};

export const EscolherPrioridade = ({ reserva, aoMudar, aoFalhar, style }) => {
  const [enviando, setEnviando] = useState(false);

  const escolher = async (nivel) => {
    if (nivel === reserva.prioridade) return;
    setEnviando(true);
    try {
      await definirPrioridade(reserva.id, nivel);
      await aoMudar();
    } catch (erro) {
      aoFalhar(erro.response?.data?.error || 'Não foi possível guardar a prioridade. Tente de novo.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div style={style}>
      <Opcoes role="group" aria-label="Prioridade do caso">
        <strong>Prioridade</strong>
        {Object.entries(NIVEIS_DE_PRIORIDADE).map(([nivel, { rotulo, icone: Icone, fundo, cor }]) => (
          <Opcao
            key={nivel} type="button" disabled={enviando} aria-pressed={reserva.prioridade === nivel}
            $ativa={reserva.prioridade === nivel} $fundo={fundo} $cor={cor} onClick={() => escolher(nivel)}
          >
            <Icone size={14} aria-hidden /> {rotulo}
          </Opcao>
        ))}
        {reserva.prioridade && <Tirar type="button" disabled={enviando} onClick={() => escolher(null)}>Tirar prioridade</Tirar>}
      </Opcoes>
      {reserva.prioridade === 'extrema' && (
        <Aviso>O paciente não recebe aviso desta escolha. Se houver risco de vida, fale com ele agora e oriente ligar para o 192 (SAMU).</Aviso>
      )}
    </div>
  );
};
