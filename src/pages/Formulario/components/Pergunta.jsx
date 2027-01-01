import { Fragment, useId } from 'react';
import Ditar from '../../../components/Acessibilidade/Ditar';
import { detalhesPedidos, opcoesDe } from '../../../utils/perguntas';
import { CheckboxGroup, CheckboxLabel, Field, Input, Label, Select, TextArea } from '../style';

const LARGURA_TOTAL = { gridColumn: '1 / -1' };
// O mesmo limite da API para o perfil de saúde.
const TAMANHO_DO_TEXTO = 1000;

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
  const { tipo = 'texto', exemplo, min, max, passo } = pergunta;
  switch (tipo) {
    case 'texto': return <Input type="text" placeholder={exemplo} maxLength={TAMANHO_DO_TEXTO} {...atributos} />;
    case 'textoLongo': return <TextArea placeholder={exemplo} {...atributos} />;
    case 'numero': return <Input type="number" placeholder={exemplo} min={min} max={max} step={passo} {...atributos} />;
    case 'data': return <Input type="date" {...atributos} />;
    default: return (
      <Select {...atributos}>
        <option value="">Selecione...</option>
        {opcoesDe(pergunta).map(({ valor, rotulo }) => <option key={valor} value={valor}>{rotulo}</option>)}
      </Select>
    );
  }
};

const CampoComRotulo = ({ pergunta, respostas, obrigatoria, onResponder }) => {
  const idDoCampo = useId();
  const { id, rotulo, larga } = pergunta;
  return (
    <Field style={larga ? LARGURA_TOTAL : undefined}>
      <Label htmlFor={idDoCampo}>{rotulo}</Label>
      <Campo
        id={idDoCampo}
        pergunta={pergunta}
        value={respostas[id] || ''}
        onChange={({ target }) => onResponder(id, target.value)}
        required={obrigatoria}
      />
      {pergunta.tipo === 'textoLongo' && <Ditar campo={rotulo} valor={respostas[id]} onMudar={(texto) => onResponder(id, texto)} />}
    </Field>
  );
};

const Pergunta = ({ pergunta, respostas, onResponder, onMarcar }) => {
  if (pergunta.tipo === 'varias') return <Varias pergunta={pergunta} marcadas={respostas[pergunta.id]} onMarcar={onMarcar} />;
  return (
    <Fragment>
      <CampoComRotulo pergunta={pergunta} respostas={respostas} obrigatoria={pergunta.obrigatoria} onResponder={onResponder} />
      {detalhesPedidos(pergunta, respostas).map((detalhe) => (
        <CampoComRotulo key={detalhe.id} pergunta={detalhe} respostas={respostas} obrigatoria={Boolean(detalhe.erro)} onResponder={onResponder} />
      ))}
    </Fragment>
  );
};

export default Pergunta;
