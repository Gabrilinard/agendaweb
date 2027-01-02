import { useCallback, useEffect, useState } from 'react';
import { getVerificacoes, putVerificacao } from '../../api/registroProfissional';
import Footer from '../../components/Footer';
import Header from '../../components/Header';
import { useNotification } from '../../contexts/NotificationContext';
import { Pagina } from '../ConfirmarPresenca/style';
import CartaoProfissional from './components/CartaoProfissional';
import { SITUACOES } from './consultas';
import { Aba, Abas, Lista, Principal } from './style';

const mensagemDe = (erro, padrao) => erro.response?.data?.error || padrao;

const VerificarProfissionais = () => {
  const { success, error: showError } = useNotification();
  const [aba, setAba] = useState(SITUACOES[0]);
  const [profissionais, setProfissionais] = useState(null);
  const [falha, setFalha] = useState('');

  const carregar = useCallback(async () => {
    setFalha('');
    setProfissionais(null);
    try {
      setProfissionais((await getVerificacoes(aba.valor)).data);
    } catch (erro) {
      setFalha(mensagemDe(erro, 'Não conseguimos carregar a lista. Confira sua internet.'));
    }
  }, [aba]);

  useEffect(() => { carregar(); }, [carregar]);

  const decidir = async ({ id }, decisao) => {
    try {
      const { data } = await putVerificacao(id, decisao);
      success(data.message);
      setProfissionais((lista) => lista.filter((profissional) => profissional.id !== id));
    } catch (erro) {
      showError(mensagemDe(erro, 'Erro ao guardar a decisão.'));
    }
  };

  return (
    <Pagina>
      <Header />
      <Principal>
        <h1>Verificar profissionais</h1>
        <p>Quem está na base pública do Ministério da Saúde (CNES) é aprovado sozinho. Aqui ficam os que precisam da sua conferência: o nome, o número e a situação <strong>ativa</strong> devem aparecer no site do conselho.</p>
        <Abas>
          {SITUACOES.map((situacao) => (
            <Aba key={situacao.valor} type="button" $ativa={situacao === aba} aria-pressed={situacao === aba} onClick={() => setAba(situacao)}>{situacao.rotulo}</Aba>
          ))}
        </Abas>
        {falha && <p role="alert">{falha}</p>}
        {!falha && !profissionais && <p>Carregando…</p>}
        {profissionais?.length === 0 && <p>{aba.vazio}</p>}
        {profissionais?.length > 0 && (
          <Lista>
            {profissionais.map((profissional) => <CartaoProfissional key={profissional.id} profissional={profissional} onDecidir={decidir} />)}
          </Lista>
        )}
      </Principal>
      <Footer />
    </Pagina>
  );
};

export default VerificarProfissionais;
