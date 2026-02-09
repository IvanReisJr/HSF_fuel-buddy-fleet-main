# 📘 Documentação de Handover - HSF Fleet Management System

**Data:** 08/02/2026
**Status:** Funcional / Em Desenvolvimento Ativo

---

## 1. 🎯 Visão Geral do Projeto
O **HSF Fleet Management** é um sistema SaaS Multi-tenant para gestão de frotas de veículos pesados. O sistema permite o controle centralizado de veículos, abastecimentos, manutenções e despesas diversas, com isolamento de dados por Sede (Filial).

### 🛠️ Tech Stack
*   **Backend:** Django 5, Django REST Framework (DRF), SQLite (Dev) / PostgreSQL (Prod).
*   **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Shadcn/UI.
*   **Comunicação:** Axios com interceptors para JWT.

---

## 2. 🚀 O Que Construímos (Últimas Implementações)
Nesta fase recente de desenvolvimento, focamos na **Gestão de Dados Existentes** e **Confiabilidade**, transformando o dashboard passivo em um sistema de gestão ativo.

### ✨ Funcionalidades Entregues
1.  **CRUD Completo**:
    *   Implementação de `api.patch()` e `api.delete()` em todos os módulos (Veículos, Combustível, Serviços, Despesas).
    *   Reutilização inteligente dos componentes `Dialog` para criar/editar (DRY Principle).
    *   Feedback visual com cores semânticas (Verde/Laranja/Vermelho) mantido em todas as telas.

2.  **Motor de Validação (Simulation Engine)**:
    *   Criação de uma rota exclusiva `/simulation` (acessível via URL) para testes "Hands-on".
    *   Script automatizado que cria massa de dados, executa edições e deleções em cascata para validar a integridade do sistema em < 30 segundos.

3.  **Refinamento de UI/UX e Dashboard 2.0**:
    *   **Resumo da Frota (Fleet Summary)**: Novo componente no Dashboard integrando dados de Veículos, Km e Custos Totais em uma tabela centralizada.
    *   **Padronização de Ações**: Unificação dos botões de ação ("+ Abastecimento", etc.) no canto superior direito de todas as páginas (Listas e Detalhes), eliminando duplicatas e botões inativos.
    *   **Exportação CSV**: Funcionalidade nativa na página de Veículos para exportar relatórios rápidos.
    *   **Atividade Recente**: Enriquecimento do feed com detalhes de Modelo, Placa e Sede para melhor contexto.

4.  **Correções Críticas**:
    *   **Filtro de Data 2026**: Correção na geração dinâmica de anos no Dashboard.
    *   **Timezone UTC**: Ajuste na comparação de datas (`getUTCMonth`) para evitar "off-by-one errors" nos relatórios mensais.
    *   **Navegação**: Correção de rotas, botões "Voltar" e links nos Cards de Veículos.
    *   **Tipagem Forte**: Resolução de conflitos `string` vs `number` nos IDs (especialmente em `VehicleDetail`).

---

## 3. 🧠 Guia para o Próximo Desenvolvedor

### Estrutura de Pastas Chave
*   `backend/core/models.py`: Definição do banco de dados. Note o uso de `Sede` para multi-tenancy.
*   `backend/api/views.py`: Lógica de API. O `BaseSedeViewSet` é crucial: ele garante que usuários só vejam dados da sua própria sede. **Não remova essa herança.**
*   `frontend/src/hooks/useFleetData.ts`: O "cérebro" do frontend. Centraliza todas as chamadas de API e estado global da frota. Se precisar adicionar uma nova entidade, comece por aqui.
*   `frontend/src/components/vehicles/AddVehicleDialog.tsx`: Exemplo canônico de formulário reutilizável (criação + edição). Use-o como base para novos formulários.

### Como Rodar o Projeto

**1. Backend (Terminal 1)**
```bash
cd backend
# Windows
venv\Scripts\Activate.ps1
# Linux/Mac
# source venv/bin/activate
python manage.py runserver
```

**2. Frontend (Terminal 2)**
```bash
cd frontend
npm run dev
```

### Como Validar Mudanças
Antes de entregar qualquer task, rode a simulação:
1.  Acesse `http://localhost:5173/simulation`.
2.  Abra o console do navegador (F12) ou veja o log na tela.
3.  Execute o teste.
4.  Se passar sem erros vermelhos, a lógica core está segura.

---

## 4. 🔮 Próximos Passos (Roadmap Sugerido)

1.  **Autenticação Robusta**:
    *   Atualmente o login é funcional, mas o refresh token automático precisa ser validado em produção.
    *   Implementar "Esqueci minha senha".

2.  **Dashboard Financeiro Avançado**:
    *   O gráfico atual mostra custos totais. Adicionar "Custo por Km Rodado" (CPK) seria um grande valor agregado.

3.  **Relatórios PDF**:
    *   O botão de exportar CSV já funciona. Adicionar geração de PDF para relatórios gerenciais.

4.  **Deploy**:
    *   Configurar Docker para facilitar o deploy em VPS/Cloud.
    *   Migrar SQLite para PostgreSQL.

---

## 5. ⚠️ Pontos de Atenção
*   **Edição de Veículos**: O componente `AddVehicleDialog` usa um gatilho oculto (`className="hidden"`) quando está em modo de edição para evitar duplicação de botões na UI. Mantenha esse padrão.
*   **Datas**: O Django salva em UTC. O Frontend converte para local. Sempre use `toISOString().split('T')[0]` ao enviar datas para o backend para evitar problemas de fuso horário.

---
*Documentação gerada automaticamente por Trae AI.*
