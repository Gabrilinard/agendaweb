import styled from 'styled-components';

export const Etapa = styled.div`
  padding: 24px;
  font-family: Figtree, sans-serif;
  color: #1a1a1a;
`;

export const Titulo = styled.h3`
  margin: 0 0 6px;
  font-size: 16px;
  font-weight: 700;
`;

export const Texto = styled.p`
  margin: 0 0 14px;
  font-size: 14px;
  line-height: 1.5;
  color: #555;
`;

export const Lista = styled.ul`
  list-style: none;
  margin: 0 0 16px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const Botao = styled.button`
  width: 100%;
  border-radius: 8px;
  font-family: inherit;
  font-size: 14px;
  cursor: pointer;

  &:focus-visible {
    outline: 3px solid #1D4ED8;
    outline-offset: 2px;
  }
`;

export const Sintoma = styled(Botao)`
  padding: 11px 14px;
  border: 1px solid #E0DFD9;
  background: #FAFAF8;
  color: #333;
  line-height: 1.4;
  text-align: left;

  &:hover {
    border-color: #B91C1C;
  }
`;

export const Continuar = styled(Botao)`
  padding: 13px;
  border: none;
  background: #1B4D3E;
  color: white;
  font-weight: 700;
`;

export const Voltar = styled(Botao)`
  margin-top: 8px;
  padding: 10px;
  border: none;
  background: none;
  color: #555;
`;

export const Alerta = styled.div`
  margin-bottom: 12px;
  padding: 20px;
  border: 2px solid #B91C1C;
  border-radius: 10px;
  background: #FEF2F2;

  ${Titulo} {
    font-size: 22px;
    color: #991B1B;
  }

  ${Texto} {
    color: #1a1a1a;
  }
`;

export const Ligar = styled.a`
  display: block;
  margin-top: 10px;
  padding: 14px;
  border-radius: 8px;
  background: ${({ $apoio }) => ($apoio ? '#1B4D3E' : '#B91C1C')};
  color: white;
  font-size: 16px;
  font-weight: 700;
  text-align: center;
  text-decoration: none;
`;

export const AreaDoAnexo = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 100%;
  padding: 20px 16px;
  border: 2px dashed #ddd;
  border-radius: 10px;
  background: #fafafa;
  color: #333;
  font: 500 13px 'Figtree', sans-serif;
  cursor: pointer;

  &:hover { border-color: #E8611A; }
  strong { font-weight: 500; }
  small { color: #2E7D32; font-size: 12px; }
`;

export const TextoDoAnexo = styled.p`
  margin: 4px 0 0;
  color: #666;
  font-size: 12px;
`;
