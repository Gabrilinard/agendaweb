import ResumoRespostas from '../../../Formulario/components/ResumoRespostas';
import { CheckboxLabel, Explicacao } from '../../../Formulario/style';

const EnviarAlertas = ({ secoes, respostas, marcado, onMudar }) => (
  <div style={{ marginTop: '16px' }}>
    <CheckboxLabel>
      <input type="checkbox" checked={marcado} onChange={({ target }) => onMudar(target.checked)} />
      Enviar também estas respostas sobre a minha saúde
    </CheckboxLabel>
    <Explicacao style={{ margin: '8px 0 0' }}>É opcional e ajuda o profissional a atender com segurança. O resto do seu perfil não vai junto.</Explicacao>
    <ResumoRespostas secoes={secoes} respostas={respostas} />
  </div>
);

export default EnviarAlertas;
