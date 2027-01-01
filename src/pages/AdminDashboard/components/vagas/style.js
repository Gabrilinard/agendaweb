import styled from 'styled-components';

const VERDE = '#1B4D3E';
const FONTE = "'Figtree', sans-serif";

export const Passos = styled.ol`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin: 0 0 10px;
  padding: 0;
  list-style: none;
  counter-reset: passo;

  li {
    counter-increment: passo;
    padding: 14px 16px;
    background: white;
    border: 1.5px solid #CFE3D8;
    border-radius: 12px;
    font-size: 13px;
    line-height: 1.5;
    color: #444;
  }

  li::before { content: counter(passo) '. '; font-weight: 800; color: ${VERDE}; }

  @media (max-width: 900px) { grid-template-columns: 1fr; gap: 8px; }
`;

export const Detalhes = styled.details`
  margin-bottom: 22px;
  font-size: 13px;
  color: #444;

  summary { color: #555; font-weight: 600; cursor: pointer; }
  ul { margin: 8px 0 0; padding-left: 20px; line-height: 1.6; }
`;

export const Cartao = styled.section`
  background: white;
  border-radius: 14px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.07);
  font-family: ${FONTE};
`;

export const Topo = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 22px;
  border-bottom: 1px solid #F0EFE9;

  div { flex: 1; min-width: 0; }
  h2 { margin: 0; font-size: 16px; font-weight: 700; color: #1a1a1a; }
  p { margin: 2px 0 0; font-size: 13px; color: #666; }
`;

export const Atualizar = styled.button`
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 9px;
  border: 1px solid #E0DFD9;
  border-radius: 6px;
  background: none;
  color: #555;
  font: 600 12px ${FONTE};
  cursor: pointer;
`;

export const Nota = styled.p`
  margin: 0;
  padding: 22px;
  text-align: center;
  font-size: 13.5px;
  color: #666;
`;

export const Candidatos = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 16px 22px 0;
  list-style: none;
`;

export const Candidato = styled.label`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border: 1px solid ${({ $urgente }) => ($urgente ? '#FED7B0' : '#E8E8E2')};
  border-radius: 10px;
  background: ${({ $urgente }) => ($urgente ? '#FFF7F0' : '#F7F7F4')};
  cursor: pointer;

  input { flex-shrink: 0; width: 18px; height: 18px; accent-color: ${VERDE}; }
  > span:nth-of-type(1) { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  strong { font-size: 14px; color: #1a1a1a; }
  small { display: block; margin-top: 2px; font-size: 12.5px; color: #555; }
`;

export const Urgencia = styled.span`
  margin-left: 6px;
  padding: 2px 7px;
  border-radius: 10px;
  background: #C2410C;
  color: white;
  font-size: 11px;
  font-weight: 700;
`;

export const Esperando = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 20px;
  background: #D1FAE5;
  color: #065F46;
  font-size: 11.5px;
  font-weight: 700;
`;

export const Rodape = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 16px;
  padding: 16px 22px 20px;

  p { flex: 1 1 220px; margin: 0; font-size: 13px; color: #555; }
`;

export const Oferecer = styled.button`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px 22px;
  border: none;
  border-radius: 10px;
  background: ${VERDE};
  color: white;
  font: 700 14.5px ${FONTE};
  cursor: pointer;

  &:disabled { background: #E4E2DB; color: #555; cursor: default; }
  @media (max-width: 480px) { width: 100%; }
`;
