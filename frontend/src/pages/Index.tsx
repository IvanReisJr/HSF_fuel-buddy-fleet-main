import { useState } from 'react';
import { Layout } from '@/components/layout/Layout';
import { StatCard } from '@/components/dashboard/StatCard';
import { CostChart } from '@/components/dashboard/CostChart';
import { MonthlyCostChart } from '@/components/dashboard/MonthlyCostChart';
import { RecentActivity } from '@/components/dashboard/RecentActivity';
import { FleetSummary } from '@/components/dashboard/FleetSummary';
import { useFleetData } from '@/hooks/useFleetData';
import { Fuel, Wrench, Receipt, Wallet, Truck, Gauge, Coins, FileText } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { calculateFleetCPK, getLast4MonthsStats, calculateVehicleConsumption } from '@/lib/fleetUtils';
import { AddFuelDialog } from '@/components/records/AddFuelDialog';
import { AddServiceDialog } from '@/components/records/AddServiceDialog';
import { AddExpenseDialog } from '@/components/records/AddExpenseDialog';
import { generateDashboardReport } from '@/lib/pdf-generator';
import { Button } from '@/components/ui/button';

const months = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function Index() {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth());
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  const {
    vehicles,
    fuelRecords,
    serviceRecords,
    expenseRecords,
    getMonthlyStats,
    isLoading,
    addFuelRecord,
    addServiceRecord,
    addExpenseRecord,
    generateDemoData
  } = useFleetData();

  const handleGenerateDemoData = async () => {
      if (confirm('Tem certeza que deseja gerar dados fictícios? Isso criará 5 veículos e 20 abastecimentos.')) {
          try {
            await generateDemoData();
            alert('Dados gerados com sucesso!');
          } catch (e) {
            alert('Erro ao gerar dados.');
          }
      }
  };

  const stats = getMonthlyStats(selectedYear, selectedMonth);
  const totalCost = (stats?.fuelCost || 0) + (stats?.serviceCost || 0) + (stats?.expenseCost || 0);

  const cpk = calculateFleetCPK(
    fuelRecords || [], 
    serviceRecords || [], 
    expenseRecords || [], 
    { month: selectedMonth, year: selectedYear }
  );

  const last4MonthsData = getLast4MonthsStats(
    fuelRecords || [],
    serviceRecords || [],
    expenseRecords || [],
    { month: selectedMonth, year: selectedYear }
  );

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

  const handleExportDashboard = () => {
    const vehiclePerformance = vehicles?.map(vehicle => {
      const vFuel = (stats?.fuelRecords || []).filter(r => r.vehicleId === vehicle.id);
      const vService = (stats?.serviceRecords || []).filter(r => r.vehicleId === vehicle.id);
      const vExpense = (stats?.expenseRecords || []).filter(r => r.vehicleId === vehicle.id);
      
      const kmPerLiter = calculateVehicleConsumption(vehicle.id, vFuel);
      
      const totalCost = vFuel.reduce((sum, r) => sum + r.totalCost, 0) +
                        vService.reduce((sum, r) => sum + r.cost, 0) +
                        vExpense.reduce((sum, r) => sum + r.cost, 0);

      return {
        plate: vehicle.plate,
        brand: vehicle.brand,
        model: vehicle.model,
        kmPerLiter,
        totalCost
      };
    }) || [];

    generateDashboardReport(
      months[selectedMonth],
      selectedYear,
      cpk,
      vehiclePerformance
    );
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
          <div className="flex flex-wrap gap-2 items-center">
            <AddFuelDialog vehicles={vehicles || []} onAdd={addFuelRecord} />
            <AddServiceDialog vehicles={vehicles || []} onAdd={addServiceRecord} />
            <AddExpenseDialog vehicles={vehicles || []} onAdd={addExpenseRecord} />
            
            <Button variant="destructive" size="sm" onClick={handleGenerateDemoData} title="Gerar Dados Fictícios">
              Gerar Dados
            </Button>

            <Button variant="outline" size="icon" onClick={handleExportDashboard} title="Exportar PDF">
              <FileText className="h-4 w-4" />
            </Button>

            <div className="w-px h-8 bg-border mx-2 hidden sm:block" />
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
                {Array.from({ length: 5 }, (_, i) => {
                  const year = new Date().getFullYear() - i;
                  return (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-[600px] mb-4">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="analytics">Análises Gráficas</TabsTrigger>
            <TabsTrigger value="fleet">Detalhes da Frota</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Main Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Custo Total"
                value={formatCurrency(totalCost)}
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Truck className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Veículos Ativos</p>
                    <p className="text-2xl font-bold">{activeVehicles}/{vehicles?.length || 0}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Gauge className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Km Total</p>
                    <p className="text-2xl font-bold">{totalMileage.toLocaleString('pt-BR')}</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-primary/10">
                    <Coins className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Custo por KM</p>
                    <p className="text-2xl font-bold">{formatCurrency(cpk)}/km</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Atividade Recente</CardTitle>
              </CardHeader>
              <CardContent>
                <RecentActivity
                  fuelRecords={stats?.fuelRecords || []}
                  serviceRecords={stats?.serviceRecords || []}
                  expenseRecords={stats?.expenseRecords || []}
                  vehicles={vehicles || []}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="col-span-full">
                <CardHeader>
                  <CardTitle>Evolução de Custos (4 Meses)</CardTitle>
                </CardHeader>
                <CardContent>
                  <MonthlyCostChart data={last4MonthsData} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Distribuição de Custos</CardTitle>
                </CardHeader>
                <CardContent>
                  <CostChart
                    data={{
                      fuel: stats?.fuelCost || 0,
                      services: stats?.serviceCost || 0,
                      expenses: stats?.expenseCost || 0,
                    }}
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="fleet" className="space-y-6">
            <FleetSummary
              vehicles={vehicles || []}
              fuelRecords={stats?.fuelRecords || []}
              serviceRecords={stats?.serviceRecords || []}
              expenseRecords={stats?.expenseRecords || []}
              allFuelRecords={fuelRecords || []}
            />
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
