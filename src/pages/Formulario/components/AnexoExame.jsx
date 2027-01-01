import { Paperclip } from 'lucide-react';
import { useId, useRef } from 'react';
import useEscolherAnexo from '../../../hooks/useEscolherAnexo';
import { ANEXO_ACEITO } from '../../../utils/anexo';
import { AttachmentBox, AttachmentHint, Field, Label } from '../style';

const AnexoExame = ({ arquivo, onEscolher, rotulo = 'Anexar exame recente (opcional)', dica = 'PNG, JPG ou PDF até 10 MB (opcional)', style }) => {
  const campo = useRef();
  const idDoRotulo = useId();
  const escolher = useEscolherAnexo(onEscolher);

  const soltar = (evento) => {
    evento.preventDefault();
    const [solto] = evento.dataTransfer.files;
    if (solto) escolher(solto);
  };

  return (
    <Field style={{ marginTop: '14px', ...style }}>
      <Label as="span" id={idDoRotulo}>{rotulo}</Label>
      <AttachmentBox type="button" aria-describedby={idDoRotulo} onClick={() => campo.current?.click()} onDrop={soltar} onDragOver={(evento) => evento.preventDefault()}>
        <Paperclip aria-hidden size={16} style={{ marginBottom: 4 }} />
        <div style={{ fontSize: 13, fontWeight: 500, color: '#1a1a1a' }}>
          {arquivo ? arquivo.name : 'Clique para anexar ou arraste um arquivo'}
        </div>
        <AttachmentHint>{dica}</AttachmentHint>
      </AttachmentBox>
      <input ref={campo} type="file" accept={ANEXO_ACEITO} onChange={({ target }) => escolher(target.files[0])} style={{ display: 'none' }} />
    </Field>
  );
};

export default AnexoExame;
