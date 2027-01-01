import { useId, useRef } from 'react';
import useEscolherAnexo from '../../../../hooks/useEscolherAnexo';
import { ANEXO_ACEITO } from '../../../../utils/anexo';
import { AreaDoAnexo, TextoDoAnexo } from './style';

const AnexarArquivo = ({ arquivo, onEscolher }) => {
  const campo = useRef();
  const idDoTitulo = useId();
  const escolher = useEscolherAnexo(onEscolher);

  const soltar = (evento) => {
    evento.preventDefault();
    const [solto] = evento.dataTransfer.files;
    if (solto) escolher(solto);
  };

  return (
    <>
      <p id={idDoTitulo} style={{ fontSize: '14px', fontWeight: '500', margin: '16px 0 8px', color: '#1a1a1a' }}>Anexar arquivos (opcional)</p>
      <AreaDoAnexo
        type="button"
        aria-describedby={idDoTitulo}
        onClick={() => campo.current?.click()}
        onDrop={soltar}
        onDragOver={(evento) => evento.preventDefault()}
      >
        <span aria-hidden style={{ fontSize: '20px' }}>↑</span>
        <strong>{arquivo ? arquivo.name : 'Clique para enviar ou arraste arquivos'}</strong>
        <small>PNG, JPG, PDF até 10MB</small>
      </AreaDoAnexo>
      <input ref={campo} type="file" onChange={({ target }) => escolher(target.files[0])} accept={ANEXO_ACEITO} style={{ display: 'none' }} />
      <TextoDoAnexo>Exames, fotos do sintoma, receitas, prontuário...</TextoDoAnexo>
    </>
  );
};

export default AnexarArquivo;
