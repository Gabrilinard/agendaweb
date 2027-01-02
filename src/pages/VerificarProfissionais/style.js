import styled from 'styled-components';

export const Principal = styled.main`
  flex: 1;
  width: 100%;
  max-width: 860px;
  margin: 0 auto;
  padding: 36px 20px 56px;
  box-sizing: border-box;
  color: #444;

  h1 { margin: 0 0 8px; color: #111; font-size: 1.6rem; font-weight: 800; }
`;

export const Abas = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 20px 0;
`;

export const Aba = styled.button`
  padding: 8px 16px;
  border: 1.5px solid ${({ $ativa }) => ($ativa ? '#1B4D3E' : '#CFCBC2')};
  border-radius: 20px;
  background: ${({ $ativa }) => ($ativa ? '#1B4D3E' : 'white')};
  color: ${({ $ativa }) => ($ativa ? 'white' : '#333')};
  font: 600 14px 'Figtree', sans-serif;
  cursor: pointer;
`;

export const Lista = styled.ul`
  display: grid;
  gap: 14px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Cartao = styled.li`
  padding: 20px;
  background: white;
  border: 1.5px solid #E5E0DA;
  border-radius: 14px;
  overflow-wrap: anywhere;

  h2 { margin: 0 0 10px; color: #111; font-size: 1.1rem; font-weight: 700; }
  a { color: #1F6F4D; font-weight: 600; }
`;

export const Dados = styled.dl`
  display: grid;
  grid-template-columns: max-content 1fr;
  gap: 4px 14px;
  margin: 0 0 14px;
  font-size: 14px;

  dt { color: #666; }
  dd { margin: 0; color: #222; font-weight: 600; }
`;

export const Acoes = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
`;

const CORES = {
  aprovar: ['#1B4D3E', 'white', '#1B4D3E'],
  recusar: ['white', '#B91C1C', '#B91C1C'],
  neutro: ['white', '#333', '#CFCBC2'],
};

export const Botao = styled.button`
  padding: 10px 18px;
  background: ${({ $tom }) => CORES[$tom][0]};
  color: ${({ $tom }) => CORES[$tom][1]};
  border: 1.5px solid ${({ $tom }) => CORES[$tom][2]};
  border-radius: 8px;
  font: 700 14px 'Figtree', sans-serif;
  cursor: pointer;

  &:disabled { opacity: 0.6; cursor: default; }
`;

export const Motivo = styled.label`
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 14px;
  color: #333;
  font-size: 14px;
  font-weight: 600;

  textarea { min-height: 70px; padding: 10px; border: 1.5px solid #CFCBC2; border-radius: 8px; font: inherit; font-weight: 400; }
`;
