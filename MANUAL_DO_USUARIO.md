# Manual do Usuário - Fuel Buddy Fleet

Bem-vindo ao **Fuel Buddy Fleet**, o sistema oficial de gestão de frotas da **Transportes HSF**. Este manual foi criado para orientar motoristas e gestores no uso diário da plataforma.

---

## 1. Primeiro Acesso e Segurança

Para garantir a segurança dos dados da empresa, o sistema possui um controle rigoroso de senhas.

### Como realizar o primeiro login
1. Acesse o sistema pelo endereço: **http://http://192.168.100.70/:5173**
   Para devidos testes em homologação:login:  admin.hsf@alsf.org.br
                                              senha: sede2026
2. Clique em **Entrar**.

### 2. Na tela de login, insira seu **E-mail** corporativo.
### 3. Utilize a **Senha Padrão** inicial: `hsf123456`.
### 4. Clique em **Entrar**.

### Troca de Senha Obrigatória
Ao entrar pela primeira vez (ou após um reset de senha), o sistema detectará que você está usando a senha provisória e bloqueará o acesso às funcionalidades principais.
1. Você será redirecionado automaticamente para a tela de **Alterar Senha**.
2. Crie uma **Nova Senha** (mínimo de 6 caracteres).
3. Confirme a nova senha e salve.
4. **Pronto!** O acesso ao sistema será liberado.

> **Dica:** Você pode alterar sua senha a qualquer momento clicando na opção "Meu Perfil" ou "Alterar Senha" no menu lateral.

---

## 2. Para Motoristas: Lançamento Rápido

Sua principal função no sistema é registrar os abastecimentos para controle de consumo.

### Como registrar um abastecimento
1. No menu lateral, clique em **Lançamento Rápido**.
2. O sistema identificará automaticamente seu usuário.
3. Preencha os campos:
   - **Veículo**: Selecione a placa do caminhão/carro que está abastecendo.
   - **Odômetro (Km)**: Digite a quilometragem atual do veículo (deve ser maior que a anterior).
   - **Litros**: Quantidade abastecida.
   - **Tipo de Combustível**: Diesel, Gasolina, Etanol, etc.
   - **Valor Total (R$)**: Custo do abastecimento.
4. Clique em **Registrar Abastecimento**.
5. Uma mensagem de confirmação aparecerá se tudo estiver correto.

---

## 3. Para Gestores: Gestão Completa

Os gestores têm acesso a ferramentas de administração e análise.

### Visualizando o Dashboard
Ao logar, você verá o **Painel Principal** com:
- **Resumo Mensal**: Cards com Gasto Total, Total de Litros e Média de Consumo da frota.
- **Gráficos**: Evolução do preço do combustível e consumo por veículo.
- **Alertas**: Veículos com manutenção próxima ou consumo anormal.

### Cadastrando Novos Veículos
1. No menu lateral, vá em **Veículos**.
2. Clique no botão **+ Novo Veículo**.
3. Preencha os dados (Placa, Modelo, Marca, Ano).
4. Salve o cadastro.

### Gerenciando a Equipe (Motoristas)
Acesse a tela **Equipe** para administrar os usuários:
- **Adicionar Motorista**: Clique em "+ Novo Usuário", insira nome, e-mail e defina a senha inicial.
- **Resetar Senha**: Se um motorista esquecer a senha, clique no botão "Resetar Senha" ao lado do nome dele. A senha voltará a ser `hsf123456`.
- **Editar Perfil**: Corrija nome ou e-mail clicando no ícone de lápis (edição).
- **Desativar Usuário**: Se um funcionário sair da empresa, use a opção "Desativar". Isso impede o acesso dele, mas **mantém o histórico** de abastecimentos salvo para relatórios futuros.

---

## 4. Relatórios de Performance

Para reuniões de diretoria ou controle mensal, gere o relatório oficial em PDF.

### Como gerar e ler o Relatório
1. No **Dashboard**, localize o botão **Exportar Relatório (PDF)** no canto superior.
2. O download iniciará automaticamente.
3. **Entendendo o PDF**:
   - **Cabeçalho**: Logo da Transportes HSF e data de geração.
   - **Tabela**: Lista zebrada (cinza/branco) com todos os veículos.
   - **Métricas**:
     - **Km/L**: Média de consumo (quanto maior, melhor).
     - **R$/Km**: Custo por quilômetro rodado.
   - **Totais**: No final da tabela, veja o Custo Total da operação e a Média Geral da frota (destacados em negrito).

---

*Em caso de dúvidas técnicas ou erros no sistema, contate o suporte de TI.*
