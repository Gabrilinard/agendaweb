import { FileCheck2, FileClock } from 'lucide-react';
import styled from 'styled-components';
import { situacaoDoFormulario } from '../utils/formularioDaConsulta';

const SITUACOES = {
  preenchido: { rotulo: 'Formulário preenchido', icone: FileCheck2, fundo: '#D1FAE5', cor: '#065F46' },
  pendente: { rotulo: 'Formulário pendente', icone: FileClock, fundo: '#FEF3C7', cor: '#92400E' },
};

const Etiqueta = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 10px;
  border-radius: 20px;
  background: ${({ $fundo }) => $fundo};
  color: ${({ $cor }) => $cor};
  font: 700 11px 'Figtree', sans-serif;
  white-space: nowrap;
`;

const EtiquetaFormulario = ({ reserva }) => {
  const situacao = SITUACOES[situacaoDoFormulario(reserva)];
  if (!situacao) return null;
  const { rotulo, icone: Icone, fundo, cor } = situacao;
  return <Etiqueta $fundo={fundo} $cor={cor}><Icone size={12} aria-hidden /> {rotulo}</Etiqueta>;
};

export default EtiquetaFormulario;
