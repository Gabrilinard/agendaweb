import { useId } from 'react';
import { opcoesDe } from '../../../utils/perguntas';
import { CheckboxGroup, CheckboxLabel, Field, Input, Label, Select, TextArea } from '../style';

const LARGURA_TOTAL = { gridColumn: '1 / -1' };

const Varias = ({ pergunta, marcadas = [], onMarcar }) => (
  <Field as="fieldset" style={{ ...LARGURA_TOTAL, border: 'none', margin: 0, padding: 0 }}>
    <Label as="legend" style={{ marginBottom: '6px' }}>{pergunta.rotulo}</Label>
    <CheckboxGroup>
      {opcoesDe(pergunta).map(({ valor, rotulo }) => (
        <CheckboxLabel key={valor}>
          <input type="checkbox" checked={marcadas.includes(valor)} onChange={() => onMarcar(pergunta.id, valor)} />
          {rotulo}
        </CheckboxLabel>
      ))}
    </CheckboxGroup>
  </Field>
);

const Campo = ({ pergunta, ...atributos }) => {
  switch (pergunta.tipo) {
    case 'texto': return <Input type="text" {...atributos} />;
    case 'textoLongo': return <TextArea placeholder={pergunta.exemplo} {...atributos} />;
    case 'data': return <Input type="date" {...atributos} />;
    default: return (
      <Select {...atributos}>
        <option value="">Selecione...</option>
        {opcoesDe(pergunta).map(({ valor, rotulo }) => <option key={valor} value={valor}>{rotulo}</option>)}
      </Select>
    );
  }
};

const Pergunta = ({ pergunta, respostas, onResponder, onMarcar }) => {
  const idDoCampo = useId();
  const { id, tipo, rotulo, obrigatoria, larga, detalhe } = pergunta;
  if (tipo === 'varias') return <Varias pergunta={pergunta} marcadas={respostas[id]} onMarcar={onMarcar} />;

  const pedeDetalhe = respostas[id] === 'sim';
  return (
    <>
      <Field style={larga ? LARGURA_TOTAL : undefined}>
        <Label htmlFor={idDoCampo}>{rotulo}</Label>
        <Campo
          id={idDoCampo}
          pergunta={pergunta}
          value={respostas[id] || ''}
          onChange={({ target }) => onResponder(id, target.value)}
          required={obrigatoria}
        />
      </Field>
      {detalhe && (
        <Field>
          <Label htmlFor={`${idDoCampo}-detalhe`}>{detalhe.rotulo}</Label>
          <Input
            id={`${idDoCampo}-detalhe`}
            value={pedeDetalhe ? respostas[detalhe.id] || '' : ''}
            onChange={({ target }) => onResponder(detalhe.id, target.value)}
            placeholder={pedeDetalhe ? '' : 'Não se aplica'}
            disabled={!pedeDetalhe}
            required={pedeDetalhe}
          />
        </Field>
      )}
    </>
  );
};

export default Pergunta;
