# HSF Fleet Management (Fuel Buddy)

Sistema de Gestão de Frota Multi-tenant (SaaS).

## 📘 Documentação Completa (Handover)
Para detalhes técnicos aprofundados, histórico de desenvolvimento recente e guia para novos desenvolvedores, consulte o arquivo **[HANDOVER.md](./HANDOVER.md)** na raiz do projeto.

## Estrutura do Projeto

O projeto segue uma arquitetura Monorepo desacoplada:

- `backend/`: API Django REST Framework.
- `frontend/`: Single Page Application (React + Vite).

## Pré-requisitos

- Python 3.10+
- Node.js 18+

## Configuração Inicial

### 1. Backend (Django)

```bash
cd backend
python -m venv venv
# Windows
.\venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

O backend rodará em `http://localhost:8000`.

### 2. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

O frontend rodará em `http://localhost:5173`.

## Funcionalidades

- **Multi-tenancy**: Usuários vinculados a uma `Sede` com isolamento de dados rigoroso.
- **Controle de Acesso (RBAC)**: Perfis de **Administrador** (Gestão Completa) e **Motorista** (Lançamento Rápido).
- **Gestão Completa**: CRUD de Veículos, Abastecimentos, Serviços, Despesas e Equipe.
- **Dashboard Ativo**: Indicadores chaves (KPIs), Gráficos mensais e Resumo de Frota.
- **Relatórios Profissionais**: Exportação de dados em PDF (Performance de Veículo e Resumo de Frota) e CSV.
- **API**: RESTful API documentada e segura.
