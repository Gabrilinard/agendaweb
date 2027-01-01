import { Check } from 'lucide-react';
import styled from 'styled-components';
import CartaoDaVaga from '../components/vagas/CartaoDaVaga';
import ComoOferecer from '../components/vagas/ComoOferecer';
import { Cartao, Nota } from '../components/vagas/style';

const Pagina = styled.div`
  padding: 28px 32px;
  font-family: 'Figtree', sans-serif;

  h1 { margin: 0 0 16px; font-size: 26px; font-weight: 800; color: #1a1a1a; }
  @media (max-width: 768px) { padding: 20px 16px; }
`;

const Lista = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const VerVagas = ({ reservas, user, ...apoio }) => {
  const vagas = reservas.filter(({ status }) => status === 'liberado');

  return (
    <Pagina>
      <h1>Vagas liberadas{vagas.length > 0 && ` (${vagas.length})`}</h1>
      <ComoOferecer />
      <Lista>
        {vagas.map((vaga) => (
          <CartaoDaVaga key={vaga.id} vaga={vaga} profissionalId={vaga.profissional_id || user?.id} {...apoio} />
        ))}
        {vagas.length === 0 && (
          <Cartao>
            <Nota><Check size={28} aria-hidden /><br />Nenhuma vaga agora. Quando um paciente liberar um horário, ele aparece aqui.</Nota>
          </Cartao>
        )}
      </Lista>
    </Pagina>
  );
};

export default VerVagas;
