import { CheckCircle, Clock } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Footer from '../../components/Footer';
import Header from '../../components/Header';
import { formatarDataCompleta, formatarHorarioBrasil } from '../../utils/formatters';
import { confirmarPeloLink } from './api';
import { Botao, Cartao, Pagina, Principal, Texto, Titulo } from './style';

const SEM_RESPOSTA = { error: 'Não conseguimos falar com o Agende Aqui. Confira sua internet.' };

const Confirmada = ({ consulta: { profissional, dia, horario } }) => (
  <>
    <CheckCircle size={44} color="#1F6F4D" aria-hidden />
    <Titulo>Presença confirmada!</Titulo>
    <Texto>Consulta com <strong>{profissional}</strong>: {formatarDataCompleta(dia)} às <strong>{formatarHorarioBrasil(horario)}</strong>.</Texto>
    <Texto>Mudou de ideia? <Link to="/minhas-consultas">Libere o horário em Minhas consultas</Link> para outra pessoa aproveitar.</Texto>
  </>
);

// "motivo" vem da API quando o link não serve mais. Sem ele a falha é passageira e vale tentar de novo.
const NaoConfirmada = ({ falha: { error, motivo }, onTentar }) => (
  <>
    <Clock size={44} color="#B93C0A" aria-hidden />
    <Titulo>Presença não confirmada</Titulo>
    <Texto>{error}</Texto>
    {motivo
      ? <Texto>Veja a situação da sua consulta em <Link to="/minhas-consultas">Minhas consultas</Link>.</Texto>
      : <Botao type="button" onClick={onTentar}>Tentar de novo</Botao>}
  </>
);

const ConfirmarPresenca = () => {
  const [parametros] = useSearchParams();
  const token = parametros.get('token');
  const [consulta, setConsulta] = useState(null);
  const [falha, setFalha] = useState(null);

  const confirmar = useCallback(async () => {
    setFalha(null);
    try {
      setConsulta((await confirmarPeloLink(token)).data);
    } catch (erro) {
      setFalha(erro.response?.data?.error ? erro.response.data : SEM_RESPOSTA);
    }
  }, [token]);

  useEffect(() => { confirmar(); }, [confirmar]);

  return (
    <Pagina>
      <Header />
      <Principal>
        <Cartao role="status">
          {consulta && <Confirmada consulta={consulta} />}
          {!consulta && falha && <NaoConfirmada falha={falha} onTentar={confirmar} />}
          {!consulta && !falha && <Titulo>Confirmando sua presença…</Titulo>}
        </Cartao>
      </Principal>
      <Footer />
    </Pagina>
  );
};

export default ConfirmarPresenca;
