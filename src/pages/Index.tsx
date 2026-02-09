import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { StatCard } from '@/components/dashboard/StatCard';
import { CostChart } from '@/components/dashboard/CostChart';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { useFleetData } from '@/hooks/useFleetData';
import { Fuel, Wrench, Receipt, Wallet, Truck, Gauge } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const months = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export default function Index() {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  const { vehicles, fuelRecords, serviceRecords, expenseRecords, getMonthlyStats, isLoading } = useFleetData();

  const stats = getMonthlyStats(selectedYear, selectedMonth);
  const totalCost = stats.fuelCost + stats.serviceCost + stats.expenseCost;

  const totalMileage = vehicles?.reduce((sum, v) => sum + v.currentMileage, 0) || 0;
  const activeVehicles = vehicles?.filter(v => v.status === 'active')?.length || 0;

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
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
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">Visão geral da sua frota</p>
          </div>
          <div className="flex gap-2">
            <Select
              value={selectedMonth.toString()}
              onValueChange={(value) => setSelectedMonth(parseInt(value))}
            >
              <SelectTrigger className="w-[140px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {months.map((month, index) => (
                  <SelectItem key={index} value={index.toString()}>
                    {month}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={selectedYear.toString()}
              onValueChange={(value) => setSelectedYear(parseInt(value))}
            >
              <SelectTrigger className="w-[100px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[2023, 2024, 2025].map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Main Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Custo Total"
            value={formatCurrency(totalCost || 0)}
            subtitle={`${months[selectedMonth]} ${selectedYear}`}
            icon={<Wallet className="h-5 w-5" />}
          />
          <StatCard
            title="Combustível"
            value={formatCurrency(stats?.fuelCost || 0)}
            subtitle={`${stats?.fuelRecords?.length || 0} abastecimentos`}
            icon={<Fuel className="h-5 w-5" />}
            variant="fuel"
          />
          <StatCard
            title="Serviços"
            value={formatCurrency(stats?.serviceCost || 0)}
            subtitle={`${stats?.serviceRecords?.length || 0} serviços`}
            icon={<Wrench className="h-5 w-5" />}
            variant="service"
          />
          <StatCard
            title="Despesas"
            value={formatCurrency(stats?.expenseCost || 0)}
            subtitle={`${stats?.expenseRecords?.length || 0} despesas`}
            icon={<Receipt className="h-5 w-5" />}
            variant="expense"
          />
        </div>

        {/* Fleet Stats */}
        <div className="grid grid-cols-2 gap-4">
          <div className="stat-card">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Truck className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Veículos Ativos</p>
                <p className="text-2xl font-bold">{activeVehicles}/{vehicles.length}</p>
              </div>
            </div>
          </div>
          <div className="stat-card">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/10">
                <Gauge className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Km Total</p>
                <p className="text-2xl font-bold">{totalMileage.toLocaleString('pt-BR')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Charts and Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="stat-card">
            <h2 className="text-lg font-semibold mb-4">Divisão de Custos</h2>
            <CostChart
              data={{
                fuel: stats?.fuelCost || 0,
                services: stats?.serviceCost || 0,
                expenses: stats?.expenseCost || 0,
              }}
            />
          </div>
          <div className="stat-card">
            <h2 className="text-lg font-semibold mb-4">Atividade Recente</h2>
            <RecentActivity
              fuelRecords={fuelRecords}
              serviceRecords={serviceRecords}
              expenseRecords={expenseRecords}
              vehicles={vehicles}
            />
          </div>
        </div>
      </div>
    </Layout>
  );
}
