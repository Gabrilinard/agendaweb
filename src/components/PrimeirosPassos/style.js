import styled from 'styled-components';

const VERDE = '#1B4D3E';

export const Caixa = styled.section`
  padding: 20px 22px;
  background: white;
  border: 1.5px solid #CFE3D8;
  border-radius: 14px;
  font-family: 'Figtree', sans-serif;
`;

export const Cabecalho = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;

  h2 { margin: 0; font-size: 17px; font-weight: 800; color: #1a1a1a; }
`;

export const Fechar = styled.button`
  padding: 4px;
  border: none;
  background: none;
  color: #555;
  font: 600 13px 'Figtree', sans-serif;
  text-decoration: underline;
  cursor: pointer;
`;

export const Abrir = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 13px;
  border: 1.5px solid #CFE3D8;
  border-radius: 20px;
  background: white;
  color: ${VERDE};
  font: 600 13px 'Figtree', sans-serif;
  cursor: pointer;
`;

export const Passos = styled.ol`
  display: grid;
  grid-template-columns: repeat(${({ $quantos }) => $quantos}, 1fr);
  gap: 18px;
  margin: 0;
  padding: 0;
  list-style: none;

  @media (max-width: 1000px) { grid-template-columns: 1fr; gap: 14px; }
`;

export const Passo = styled.li`
  display: flex;
  gap: 11px;

  h3 { margin: 3px 0 4px; font-size: 14px; font-weight: 700; color: #1a1a1a; }
  p { margin: 0; font-size: 13px; line-height: 1.45; color: #555; }
`;

export const Numero = styled.span`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: ${VERDE};
  color: white;
  font-size: 13px;
  font-weight: 700;
`;

export const Acao = styled.button`
  margin-top: 8px;
  padding: 7px 13px;
  border: none;
  border-radius: 8px;
  background: #E8F5EF;
  color: ${VERDE};
  font: 700 12.5px 'Figtree', sans-serif;
  cursor: pointer;
`;

export const Subtitulo = styled.h3`
  margin: 20px 0 10px;
  padding-top: 16px;
  border-top: 1px solid #EEECE6;
  font-size: 14px;
  font-weight: 700;
  color: #1a1a1a;

  span { margin-left: 6px; color: #666; font-size: 12.5px; font-weight: 600; }
`;

export const Itens = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Item = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 12px;
  border: 1.5px solid ${({ $feito }) => ($feito ? '#E4E2DB' : '#F0C48A')};
  border-radius: 8px;
  background: ${({ $feito }) => ($feito ? '#F7F7F4' : '#FFF9F0')};
  color: ${({ $feito }) => ($feito ? '#555' : '#7A4100')};
  font: 600 13px 'Figtree', sans-serif;
  text-align: left;
  cursor: ${({ $feito }) => ($feito ? 'default' : 'pointer')};

  svg { flex-shrink: 0; }
  small { font-weight: 400; }
`;
