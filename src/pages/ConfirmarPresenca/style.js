import styled from 'styled-components';

export const Pagina = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: #F7F3EE;
  font-family: 'Figtree', sans-serif;
`;

export const Principal = styled.main`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 20px;
`;

export const Cartao = styled.section`
  width: 100%;
  max-width: 480px;
  padding: 36px 28px;
  background: white;
  border: 1.5px solid #E5E0DA;
  border-radius: 16px;
  text-align: center;
`;

export const Titulo = styled.h1`
  margin: 14px 0 12px;
  font-size: 1.5rem;
  font-weight: 800;
  color: #111;
`;

export const Texto = styled.p`
  margin: 0 0 12px;
  font-size: 0.95rem;
  line-height: 1.55;
  color: #444;

  a { color: #1F6F4D; font-weight: 600; }
`;

export const Botao = styled.button`
  padding: 12px 24px;
  border: none;
  border-radius: 10px;
  background: #1C5C40;
  color: white;
  font: 700 0.92rem 'Figtree', sans-serif;
  cursor: pointer;
`;
