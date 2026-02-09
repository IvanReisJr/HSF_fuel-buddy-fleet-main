# Fase 2: Spec - Definição de Design System e UX

## 1. Design System (Tailwind Configuration)
Atualizar `tailwind.config.js` para estabelecer a identidade visual da HSF.

### Paleta de Cores
Utilizar as cores do Tailwind (Slate e Blue) como base, mas mapeá-las para nomes semânticos.

- **Primary**: Blue-600 (`#2563eb`) / Hover: Blue-700 (`#1d4ed8`)
- **Secondary**: Slate-100 (`#f1f5f9`) / Hover: Slate-200 (`#e2e8f0`)
- **Destructive**: Red-500 (`#ef4444`)
- **Background**: White (`#ffffff`)
- **Foreground**: Slate-900 (`#0f172a`)
- **Muted**: Slate-500 (`#64748b`)
- **Border**: Slate-200 (`#e2e8f0`)

### Tipografia e Formas
- **Font Family**: Inter (sans-serif) - *Verificar se está importada, caso contrário usar sans padrão.*
- **Border Radius**: `0.375rem` (6px) -> `rounded-md`.
- **Shadows**:
  - Cards: `shadow-sm`
  - Modais/Popovers: `shadow-lg`

## 2. Componentes Base (Refatoração)

### Button
Padronizar o componente `Button` para incluir suporte nativo a `loading`.
- **Props**: Adicionar `isLoading`.
- **Comportamento**: Quando `isLoading` for true:
  - Desabilitar interação (`disabled`).
  - Mostrar `Loader2` (lucide-react) com animação `animate-spin`.
  - Manter a largura do botão para evitar layout shift.

### Input / Select
- **Default**: `h-10`, `rounded-md`, `border-input`, `bg-background`.
- **Focus**: `ring-2`, `ring-ring`, `ring-offset-2`.
- **Error**: Borda vermelha (`border-destructive`) quando houver erro.

## 3. Feedback de UX

### Validação de Formulário
- **Mensagens de Erro**: O componente `FormMessage` deve renderizar texto `text-xs` (12px) e `text-destructive` (Vermelho).
- **Feedback Visual no Input**: O input deve receber classe de erro se o campo for inválido.

### Estados de Carregamento
- **Submissão**: O botão de "Salvar" ou "Registrar" deve entrar em estado de loading imediatamente após o clique e permanecer até a resolução da Promise.
- **Sucesso**: O modal deve fechar automaticamente. Toast de sucesso deve aparecer.
- **Erro**: O modal permanece aberto. Toast de erro deve aparecer.

## 4. Plano de Implementação

1.  **Configuração**: Atualizar `tailwind.config.js` com as extensões de tema.
2.  **Componentes**: Refatorar `Button.tsx` (se necessário) ou apenas a utilização nos modais para incluir o estado de loading.
3.  **Refatoração de Modais**:
    -   Atualizar `AddFuelDialog`, `AddServiceDialog`, `AddExpenseDialog`.
    -   Aplicar classes de transição (`transition-all duration-200`).
    -   Garantir fechamento automático no sucesso.
4.  **Dashboard**: Atualizar layout para Grid responsivo.
