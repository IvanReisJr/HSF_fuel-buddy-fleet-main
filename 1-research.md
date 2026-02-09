# Fase 1: Research - Mapeamento e Análise

## 1. Mapeamento de Componentes de Formulário
Os formulários atuais (`AddFuelDialog`, `AddServiceDialog`) utilizam componentes encapsulados do diretório `src/components/ui`, que parecem ser derivados do Shadcn UI/Radix primitives.

- **Dialog**: Wrapper padrão do Radix UI.
- **Button**: Componente base, usado com `variant="secondary"` nos gatilhos.
- **Input/Select**: Componentes padrão com estilização básica.
- **Form**: Wrapper do `react-hook-form` com `zodResolver`.
- **Validation**: O componente `FormMessage` é usado para exibir erros, mas a consistência visual (texto vermelho pequeno) depende das classes utilitárias padrão, que podem não estar alinhadas com o guia de estilo desejado.
- **Loading State**: Embora `Loader2` seja importado, a lógica de desabilitar o botão e mostrar o spinner durante o envio (`isSubmitting`) não está consistentemente implementada nos botões de ação primária dentro dos modais.

## 2. Configuração do Tailwind (`tailwind.config.js`)
A configuração atual está **vazia** em relação a personalizações de tema:

```javascript
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {}, // Nenhuma cor institucional definida
  },
  plugins: [],
}
```

**Problema Crítico:** As cores institucionais (Cinza Ardósia, Azul Institucional) **não estão definidas**. O projeto está utilizando a paleta padrão do Tailwind, o que resulta em uma aparência genérica ("amadora") e inconsistente com a identidade visual da HSF.

## 3. Localização de Chamadas de Modais
Os principais modais de registro são chamados em `frontend/src/pages/Index.tsx` (Dashboard):

- `AddFuelDialog`
- `AddServiceDialog`
- `AddExpenseDialog`

Eles estão agrupados em um container flex:
```tsx
<div className="flex flex-wrap gap-2 items-center">
  <AddFuelDialog ... />
  <AddServiceDialog ... />
  <AddExpenseDialog ... />
  ...
</div>
```

Também há referências em `Vehicles.tsx` para `AddVehicleDialog`.

## Conclusão da Fase 1
O sistema carece de uma fundação visual sólida. A ausência de um Design System configurado no Tailwind e a falta de feedback visual explícito (loading states, mensagens de erro padronizadas) são os principais pontos a serem abordados na fase de Especificação e Implementação.
