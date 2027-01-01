import styled from 'styled-components';

const BORDA = '#E2E8E5';

export const Grupo = styled.fieldset`
  min-width: 0;
  margin: 0 0 12px;
  padding: 0;
  border: none;
  font-family: 'Figtree', sans-serif;
  font-size: 13.5px;
`;

export const NomeDoGrupo = styled.legend`
  margin: 0 0 2px;
  padding: 0;
  font-size: 13.5px;
  line-height: 1.4;
  color: #1a1a1a;
  font-weight: 700;
  overflow-wrap: anywhere;
`;

export const Itens = styled.ul`
  margin: 0;
  padding: 0;
  list-style: none;
`;

export const Item = styled.li`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
  padding: 7px 0;
  border-bottom: 1px solid ${BORDA};
  color: #1a1a1a;

  label {
    display: flex;
    align-items: center;
    gap: 8px;
    cursor: pointer;
  }
`;

export const Detalhe = styled.span`
  flex: 1 1 100%;
  color: #5a6872;
  font-size: 12.5px;
`;
