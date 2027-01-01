import { CheckboxLabel, Explicacao, SectionBlock } from '../style';

const GuardarSaude = ({ jaTemPerfil, marcado, onMudar }) => (
  <SectionBlock>
    <CheckboxLabel>
      <input type="checkbox" checked={marcado} onChange={({ target }) => onMudar(target.checked)} />
      {jaTemPerfil ? 'Atualizar o meu perfil de saúde com estas respostas' : 'Guardar minhas respostas de saúde para a próxima consulta'}
    </CheckboxLabel>
    <Explicacao style={{ margin: '8px 0 0' }}>
      É opcional. Só você abre o seu perfil, e pode mudar ou apagar quando quiser, em Conta.
      Cada profissional recebe só as respostas que você enviar no formulário dele.
    </Explicacao>
  </SectionBlock>
);

export default GuardarSaude;
