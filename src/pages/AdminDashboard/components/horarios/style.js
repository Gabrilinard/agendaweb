import styled from 'styled-components';

const VERDE = '#1B4D3E';

export const Pagina = styled.div`
  padding: 28px 32px;
  font-family: Figtree, sans-serif;
  @media (max-width: 768px) { padding: 20px 16px; }
`;

export const Titulo = styled.h1`
  margin: 0;
  font-size: 26px;
  font-weight: 800;
  color: #1a1a1a;
`;

export const Subtitulo = styled.p`
  margin: 6px 0 24px;
  max-width: 560px;
  font-size: 14px;
  color: #666;
`;

export const Cartao = styled.section`
  background: white;
  border-radius: 14px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.07);
`;

export const Abas = styled.div`
  display: flex;
  gap: 4px;
  padding: 16px 20px 0;
  border-bottom: 1px solid #F0EFE9;
`;

export const Aba = styled.button`
  padding: 10px 16px;
  border: none;
  border-radius: 8px 8px 0 0;
  background: ${({ $ativa }) => ($ativa ? '#F0EFE9' : 'transparent')};
  color: ${({ $ativa }) => ($ativa ? '#1a1a1a' : '#666')};
  font: ${({ $ativa }) => ($ativa ? 700 : 400)} 13px Figtree, sans-serif;
  cursor: pointer;
`;

export const Linha = styled.li`
  display: grid;
  grid-template-columns: 130px 1fr;
  gap: 12px 20px;
  padding: 18px 24px;
  border-bottom: 1px solid #F0EFE9;
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    padding: 16px;
  }
`;

export const Marcador = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  align-self: ${({ $dia }) => ($dia ? 'start' : 'flex-end')};
  padding-bottom: ${({ $dia }) => ($dia ? 0 : '9px')};
  font-size: ${({ $dia }) => ($dia ? '15px' : '13px')};
  font-weight: ${({ $dia }) => ($dia ? 700 : 500)};
  color: #333;
  cursor: pointer;
  input {
    width: 18px;
    height: 18px;
    accent-color: ${VERDE};
    cursor: pointer;
  }
`;

export const Campos = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
`;

export const Campo = styled.label`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  font-weight: 500;
  color: #555;
  input, select {
    padding: 8px 10px;
    border: 1.5px solid #E0DFD9;
    border-radius: 8px;
    background: white;
    color: #1a1a1a;
    font: 14px Figtree, sans-serif;
  }
`;

export const Horarios = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 12px;
`;

export const Horario = styled.span`
  display: inline-flex;
  align-items: center;
  padding: 3px 4px 3px 10px;
  border-radius: 6px;
  background: #E8F5EF;
  color: ${VERDE};
  font-size: 13px;
  font-weight: 600;
  button {
    padding: 2px 6px;
    border: none;
    background: none;
    color: inherit;
    font-size: 15px;
    line-height: 1;
    cursor: pointer;
  }
`;

export const Aviso = styled.p`
  margin: 0;
  font-size: 13px;
  color: #666;
`;

export const BotaoSecundario = styled.button`
  padding: ${({ $pequeno }) => ($pequeno ? '6px 12px' : '10px 20px')};
  border: 1.5px solid #E0DFD9;
  border-radius: 8px;
  background: white;
  color: #444;
  font: 600 ${({ $pequeno }) => ($pequeno ? '12px' : '14px')} Figtree, sans-serif;
  cursor: pointer;
  &:hover { border-color: #bbb; }
  &:disabled { opacity: 0.5; cursor: not-allowed; }
`;

export const BotaoPrincipal = styled(BotaoSecundario)`
  border-color: ${VERDE};
  background: ${VERDE};
  color: white;
`;

export const Rodape = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 24px;
`;

export const FormularioBloqueio = styled.form`
  display: grid;
  gap: 16px;
  padding: 20px 24px;
`;

export const Periodo = styled.li`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #F0EFE9;
  font-size: 14px;
  color: #1a1a1a;
`;

export const AvisoConsultas = styled.div`
  flex-basis: 100%;
  padding: 14px 16px;
  border: 1.5px solid #FBD9A5;
  border-radius: 10px;
  background: #FFF7F0;
  color: #7A4100;
  font-size: 13px;
  p { margin: 4px 0 8px; }
  ul { margin: 0 0 12px; padding-left: 18px; }
`;
