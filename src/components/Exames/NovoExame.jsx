import { useId, useState } from 'react';
import { useNotification } from '../../contexts/NotificationContext';
import { Actions, BotaoDeTexto, Button, Field, Grid, Input, Label, Select } from '../../pages/Formulario/style';
import { erroNoExame, TAMANHO_DO_NOME, TIPOS_DE_EXAME } from '../../utils/exames';
import { formatarDataBrasil } from '../../utils/formatters';

// Não é um <form> porque também aparece dentro do formulário de pré-consulta.
const NovoExame = ({ arquivo, onGuardar, onCancelar }) => {
  const { error: showError, success } = useNotification();
  const idBase = useId();
  const [dados, setDados] = useState({ tipo: '', descricao: '', dataExame: '' });
  const [salvando, setSalvando] = useState(false);
  const hoje = formatarDataBrasil(new Date());

  const campo = (nome) => ({
    id: `${idBase}-${nome}`,
    value: dados[nome],
    onChange: ({ target }) => setDados((atuais) => ({ ...atuais, [nome]: target.value })),
  });

  const handleGuardar = async () => {
    const exame = { ...dados, descricao: dados.tipo === 'outro' ? dados.descricao : '', arquivo };
    const erro = erroNoExame(exame, hoje);
    if (erro) { showError(erro); return; }

    setSalvando(true);
    try {
      await onGuardar(exame);
      success('Exame guardado na sua pasta.');
    } catch (falha) {
      showError(falha.response?.data?.error || 'Erro ao guardar o exame.');
      setSalvando(false);
    }
  };

  return (
    <>
      <Grid style={{ marginTop: '12px' }}>
        <Field>
          <Label htmlFor={`${idBase}-tipo`}>Tipo do exame</Label>
          <Select {...campo('tipo')}>
            <option value="">Selecione...</option>
            {TIPOS_DE_EXAME.map(({ valor, rotulo }) => <option key={valor} value={valor}>{rotulo}</option>)}
          </Select>
        </Field>
        <Field>
          <Label htmlFor={`${idBase}-dataExame`}>Data do exame</Label>
          <Input type="date" max={hoje} {...campo('dataExame')} />
        </Field>
        {dados.tipo === 'outro' && (
          <Field>
            <Label htmlFor={`${idBase}-descricao`}>Qual exame?</Label>
            <Input
              type="text"
              maxLength={TAMANHO_DO_NOME}
              onKeyDown={(evento) => evento.key === 'Enter' && evento.preventDefault()}
              {...campo('descricao')}
            />
          </Field>
        )}
      </Grid>
      <Actions style={{ marginTop: '14px', paddingTop: '14px' }}>
        <BotaoDeTexto type="button" onClick={onCancelar}>Cancelar</BotaoDeTexto>
        <Button type="button" onClick={handleGuardar} disabled={salvando}>{salvando ? 'Guardando...' : 'Guardar exame'}</Button>
      </Actions>
    </>
  );
};

export default NovoExame;
