# 📘 Documentação de Handover - HSF Fleet Management System

**Data:** 09/02/2026
**Status:** Funcional / Fase 3 Concluída (Controle de Acesso e Relatórios PDF)

---

## 1. 🎯 Visão Geral do Projeto
O **HSF Fleet Management** é um sistema SaaS Multi-tenant para gestão de frotas de veículos pesados. O sistema permite o controle centralizado de veículos, abastecimentos, manutenções e despesas diversas, com isolamento de dados por Sede (Filial) e controle de acesso baseado em funções (RBAC).

### 🛠️ Tech Stack
*   **Backend:** Django 5, Django REST Framework (DRF), SQLite (Dev) / PostgreSQL (Prod), Docker.
*   **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, Shadcn/UI, JSPDF (Relatórios).
*   **Comunicação:** Axios com interceptors para JWT.
*   **Infraestrutura:** Docker e Docker Compose para orquestração de containers.

---

## 2. 🚀 O Que Construímos (Últimas Implementações)
Nesta fase, implementamos **Relatórios PDF Profissionais**, **Controle de Acesso Robusto (RBAC)** e uma **Interface Dedicada para Motoristas**, além de estabilizar o ambiente com Docker.

### ✨ Funcionalidades Entregues
1.  **Relatórios PDF e Exportação (Fase 2)**:
    *   **Relatório de Performance Veicular**: Botão dedicado no detalhe do veículo que gera um PDF contendo histórico de abastecimentos, serviços e média de consumo consolidada.
    *   **Resumo Mensal da Frota**: Exportação direta do Dashboard com KPIs, ranking de melhor/pior consumo e custos por categoria.
    *   **Tratamento de Dados**: Fallbacks inteligentes para veículos sem dados ("Sem consumo no período").

2.  **Controle de Acesso e Perfis (Fase 3)**:
    *   **Sistema de Roles**: Diferenciação clara entre `ADMIN` (Gestor) e `DRIVER` (Motorista).
    *   **Interface do Motorista (Driver Home)**: Tela simplificada e focada em "Lançamento Rápido" (Novo Abastecimento / Serviço), sem acesso a dashboards financeiros.
    *   **Gestão de Equipe**: Nova tela para Admins criarem e gerenciarem usuários, com atribuição automática de Sede.
    *   **Segurança de Dados**:
        *   **Frontend**: Menus filtrados dinamicamente na Sidebar.
        *   **Backend**: `BaseSedeViewSet` e `BaseSedeAdmin` garantem que usuários só acessem dados de sua própria Sede. Bloqueio de acesso cruzado via URL.

3.  **Dockerização e Estabilidade**:
    *   Ambiente completo rodando em containers (Frontend + Backend).
    *   Correção de conflitos de versões do Tailwind CSS.
    *   Ajustes críticos em interceptors do Axios para evitar loops de login e erros 401.

4.  **Identidade Visual**:
    *   Atualização da logo para "Associação Lar São Francisco".
    *   Ajustes de layout e responsividade na tela de Login e Sidebar.

---

## 3. 🧠 Guia para o Próximo Desenvolvedor

### Estrutura de Pastas Chave
*   `backend/core/models.py`: Definição do banco de dados. `CustomUser` agora possui campo `role`.
*   `backend/api/views.py`: `UserViewSet` adicionado para gestão de equipe. Lógica de `get_queryset` refinada para segurança por Sede.
*   `frontend/src/lib/pdf-generator.ts`: Centraliza toda a lógica de geração de relatórios PDF (JSPDF + AutoTable).
*   `frontend/src/pages/DriverHome.tsx`: Entry-point para usuários com role `DRIVER`.
*   `frontend/src/hooks/useUsers.ts`: Hook para gestão de estado da equipe.

### Como Rodar o Projeto (Docker - Recomendado)

```bash
# Na raiz do projeto
docker-compose up --build
```
*   Frontend: `http://localhost:5173`
*   Backend: `http://localhost:8000`

### Como Validar Mudanças
1.  **Testar Acesso**: Logue como `DRIVER` e tente acessar `/dashboard` ou `/expenses`. O sistema deve redirecionar para `/driver-home`.
2.  **Testar PDF**: Gere um relatório na tela de um veículo e verifique se os cálculos de média batem com a tela.

---

## 4. 🔮 Próximos Passos (Roadmap Sugerido)

1.  **Dashboard Financeiro Avançado**:
    *   Implementar cálculo de Custo por KM (CPK) detalhado por pneu/manutenção.

2.  **Notificações**:
    *   Alertas de manutenção preventiva baseada na quilometragem lançada.

3.  **App Mobile (PWA)**:
    *   Otimizar a `DriverHome` para funcionar como um aplicativo nativo para os motoristas em campo.

---

## 5. ⚠️ Pontos de Atenção
*   **Privacidade de Sede**: Ao criar novos Models ou Views, **sempre** herde de `BaseSedeViewSet` (API) ou `BaseSedeAdmin` (Django Admin) para garantir que os dados não vazem entre sedes.
*   **Roles**: O frontend apenas esconde menus. A segurança real está no Backend (`permissions.IsAuthenticated` + filtros de QuerySet). Nunca confie apenas na validação do frontend.

---
*Documentação atualizada por Trae AI.*
