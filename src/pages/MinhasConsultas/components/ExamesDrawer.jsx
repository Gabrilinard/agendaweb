import { X } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { putExamesDaConsulta } from '../../../api/exames';
import EscolherExames from '../../../components/Exames/EscolherExames';
import { useNotification } from '../../../contexts/NotificationContext';
import useDialogo from '../../../hooks/useDialogo';
import useExames from '../../../hooks/useExames';
import { BotaoDeTexto, Explicacao } from '../../Formulario/style';
import { CloseBtn, Drawer, DrawerHeader, DrawerTitle, Overlay, SaveBtn } from '../styles';

const idsDaConsulta = (exames, reservaId) => exames
  .filter(({ compartilhadoCom }) => compartilhadoCom.some((consulta) => consulta.reservaId === reservaId))
  .map(({ id }) => id);

const ExamesDrawer = ({ consulta, onClose }) => {
  const navigate = useNavigate();
  const { error: showError, success } = useNotification();
  const { exames, carregando, falhou } = useExames();
  const [mudados, setMudados] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const dialogo = useDialogo(true, onClose);
  const escolhidos = mudados ?? idsDaConsulta(exames, consulta.id);

  const handleSalvar = async () => {
    setSalvando(true);
    try {
      await putExamesDaConsulta(consulta.id, escolhidos);
      success('Exames desta consulta atualizados.');
      onClose();
    } catch (erro) {
      showError(erro.response?.data?.error || 'Erro ao compartilhar os exames.');
      setSalvando(false);
    }
  };

  return (
    <>
      <Overlay $open onClick={onClose} />
      <Drawer $open {...dialogo} aria-label="Exames da consulta">
        <DrawerHeader>
          <DrawerTitle>Exames da consulta</DrawerTitle>
          <CloseBtn onClick={onClose} aria-label="Fechar"><X size={20} /></CloseBtn>
        </DrawerHeader>
        <Explicacao style={{ margin: 0 }}>{`Marque o que ${consulta.nomeOutro || 'o profissional'} pode ver. Desmarque para parar de compartilhar.`}</Explicacao>
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {carregando && <Explicacao>Carregando...</Explicacao>}
          {falhou && <Explicacao role="alert">Não conseguimos carregar seus exames. Feche e tente de novo.</Explicacao>}
          {!carregando && !falhou && !exames.length && <Explicacao>Sua pasta de exames está vazia.</Explicacao>}
          <EscolherExames exames={exames} escolhidos={escolhidos} onMudar={setMudados} />
          <BotaoDeTexto type="button" onClick={() => navigate('/conta')} style={{ fontSize: '13px' }}>Abrir minha pasta de exames</BotaoDeTexto>
        </div>
        {exames.length > 0 && <SaveBtn onClick={handleSalvar} disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar escolha'}</SaveBtn>}
      </Drawer>
    </>
  );
};

export default ExamesDrawer;
