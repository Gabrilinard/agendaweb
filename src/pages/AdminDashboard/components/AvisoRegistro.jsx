import { Clock, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import styled from 'styled-components';
import { formatarNumeroConselho } from '../../Registrar/utils/formatters';
import useMeuRegistro from '../hooks/useMeuRegistro';

const Caixa = styled.section`
  margin: 20px 20px 0;
  padding: 18px 20px;
  background: #FFF9F0;
  border: 1.5px solid #F0C48A;
  border-radius: 14px;
  color: #444;
  font: 400 14px/1.5 'Figtree', sans-serif;

  h2 { display: flex; align-items: center; gap: 8px; margin: 0 0 6px; color: #7A4100; font-size: 16px; font-weight: 700; }
  p { margin: 0 0 8px; }
`;

const Correcao = styled.form`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 10px;
  margin-top: 12px;

  label { display: flex; flex-direction: column; gap: 4px; font-weight: 600; }
  input { width: 220px; max-width: 100%; padding: 9px 12px; border: 1.5px solid #CFCBC2; border-radius: 8px; font: inherit; }
  button { padding: 10px 16px; border: none; border-radius: 8px; background: #1B4D3E; color: white; font: inherit; font-weight: 700; cursor: pointer; }
  button:disabled { opacity: 0.6; cursor: default; }
`;

const TEXTOS = {
  em_verificacao: {
    Icone: Clock,
    titulo: 'Seu registro está em verificação',
    texto: 'Não encontramos seu registro na base pública do Ministério da Saúde, então uma pessoa vai conferir. Avisaremos por e-mail.',
  },
  recusado: {
    Icone: ShieldAlert,
    titulo: 'Não conseguimos verificar seu registro',
    texto: 'Confira seu nome em Minha conta e o número abaixo. Ao mudar um deles, seu registro volta para a conferência.',
  },
};

const ESPECIALIDADE_OU_CATEGORIA = ['dentista', 'nutricionista', 'fisioterapeuta', 'fonoaudiologo', 'psicologo'];
const mascaraDe = (tipo, numero) => {
  if (ESPECIALIDADE_OU_CATEGORIA.includes(tipo)) return tipo;
  return /^CRM/i.test(numero) ? 'medico' : 'outros';
};

const AvisoRegistro = ({ user, notify }) => {
  const { registro, corrigir } = useMeuRegistro(user?.id);
  const [digitado, setDigitado] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const aviso = TEXTOS[registro?.situacao];
  if (!aviso) return null;

  const { Icone, titulo, texto } = aviso;
  const numero = digitado ?? registro.numeroConselho ?? '';

  const enviar = async (evento) => {
    evento.preventDefault();
    setEnviando(true);
    try {
      const { situacao } = await corrigir(numero);
      if (situacao === 'verificado') notify.success('Registro verificado! Seu perfil já aparece para os pacientes.');
      else notify.success('Número enviado para conferência.');
    } catch (erro) {
      notify.showError(erro.response?.data?.error || 'Erro ao enviar o número.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Caixa role="status" aria-label="Situação do seu registro">
      <h2><Icone size={19} aria-hidden /> {titulo}</h2>
      {registro.motivo && <p><strong>Motivo:</strong> {registro.motivo}</p>}
      <p>{texto}</p>
      <p>Enquanto isso, os pacientes não veem seu perfil e você não pode marcar consultas.</p>
      <Correcao onSubmit={enviar}>
        <label>
          Número do conselho
          <input value={numero} required maxLength={20}
            onChange={(e) => setDigitado(formatarNumeroConselho(e.target.value, mascaraDe(user.tipoProfissional, registro.numeroConselho)))} />
        </label>
        <button type="submit" disabled={enviando || numero === registro.numeroConselho}>Corrigir número</button>
      </Correcao>
    </Caixa>
  );
};

export default AvisoRegistro;
