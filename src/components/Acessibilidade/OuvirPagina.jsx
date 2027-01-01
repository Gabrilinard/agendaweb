import { Square, Volume2 } from 'lucide-react';
import styled from 'styled-components';
import useLeitura from '../../hooks/useLeitura';

const Botao = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border: 1.5px solid #1B4D3E;
  border-radius: 8px;
  background: white;
  color: #1B4D3E;
  font-family: 'Figtree', sans-serif;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
`;

const OuvirPagina = ({ style }) => {
  const { disponivel, lendo, alternar } = useLeitura();
  if (!disponivel) return null;
  const Icone = lendo ? Square : Volume2;
  return (
    <Botao type="button" data-nao-ler onClick={alternar} style={style}>
      <Icone size={15} aria-hidden /> {lendo ? 'Parar leitura' : 'Ouvir esta página'}
    </Botao>
  );
};

export default OuvirPagina;
