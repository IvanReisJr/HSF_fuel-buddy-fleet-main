import { Layout } from '@/components/layout/Layout';
import { RecordsList } from '@/components/records/RecordsList';
import { AddExpenseDialog } from '@/components/records/AddExpenseDialog';
import { useFleetData } from '@/hooks/useFleetData';
import { Receipt } from 'lucide-react';

export default function ExpensesPage() {
  const { vehicles, expenseRecords, addExpenseRecord, deleteExpenseRecord, isLoading } = useFleetData();

  const sortedRecords = [...expenseRecords].sort((a, b) => b.date.getTime() - a.date.getTime());
  const totalCost = expenseRecords.reduce((sum, r) => sum + r.cost, 0);

  const categoryTotals = expenseRecords.reduce((acc, r) => {
    acc[r.category] = (acc[r.category] || 0) + r.cost;
    return acc;
  }, {} as Record<string, number>);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-[50vh]">
          <div className="animate-pulse text-muted-foreground">Carregando...</div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Despesas</h1>
            <p className="text-muted-foreground">{expenseRecords.length} despesas registradas</p>
          </div>
          <AddExpenseDialog vehicles={vehicles} onAdd={addExpenseRecord} />
        </div>

        {/* Stats */}
        <div className="stat-card bg-expense-muted border-expense/20">
          <p className="text-sm text-muted-foreground mb-1">Total de Despesas</p>
          <p className="text-2xl font-bold text-expense">{formatCurrency(totalCost)}</p>
          {Object.keys(categoryTotals).length > 0 && (
            <div className="flex flex-wrap gap-4 mt-3 pt-3 border-t border-border">
              {Object.entries(categoryTotals).map(([category, value]) => {
                const labels = {
                  toll: 'Pedágio',
                  parking: 'Estacionamento',
                  insurance: 'Seguro',
                  tax: 'Impostos',
                  other: 'Outros',
                };
                return (
                  <div key={category} className="text-sm">
                    <span className="text-muted-foreground">{labels[category as keyof typeof labels]}: </span>
                    <span className="font-medium">{formatCurrency(value)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Records */}
        {expenseRecords.length === 0 ? (
          <div className="text-center py-16">
            <div className="mx-auto w-16 h-16 rounded-full bg-expense/10 flex items-center justify-center mb-4">
              <Receipt className="h-8 w-8 text-expense" />
            </div>
            <h3 className="text-lg font-medium text-foreground mb-2">Nenhuma despesa registrada</h3>
            <p className="text-muted-foreground mb-4">Comece registrando a primeira despesa.</p>
            <AddExpenseDialog vehicles={vehicles} onAdd={addExpenseRecord} />
          </div>
        ) : (
          <RecordsList
            type="expense"
            records={sortedRecords}
            vehicles={vehicles}
            onDelete={deleteExpenseRecord}
          />
        )}
      </div>
    </Layout>
  );
}
