import { useState } from 'react';
import { useFleetData } from '@/hooks/useFleetData';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Layout } from '@/components/layout/Layout';
import { Loader2, Play } from 'lucide-react';

export default function Simulation() {
  const { 
    addVehicle, addFuelRecord, addServiceRecord, addExpenseRecord,
    updateVehicle, updateFuelRecord, deleteVehicle, deleteExpenseRecord 
  } = useFleetData();
  
  const [logs, setLogs] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const log = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setLogs(prev => [`[${timestamp}] ${message}`, ...prev]);
  };

  const runSimulation = async () => {
    setIsRunning(true);
    setLogs([]);
    log("Iniciando Teste de Validação 'Hands-on'...");

    try {
      // 1. Criação de Massa de Dados
      log("--- FASE 1: INSERÇÃO DE DADOS ---");
      const createdVehicles = [];
      
      const vehicleData = [
        { plate: 'ABC-1234', brand: 'Volvo', model: 'FH 540', year: 2023, currentMileage: 50000, status: 'active' },
        { plate: 'DEF-5678', brand: 'Scania', model: 'R450', year: 2022, currentMileage: 120000, status: 'active' },
        { plate: 'GHI-9012', brand: 'Mercedes-Benz', model: 'Accelo 1016', year: 2024, currentMileage: 10000, status: 'active' },
        { plate: 'JKL-3456', brand: 'Volkswagen', model: 'Constellation', year: 2021, currentMileage: 85000, status: 'maintenance' },
        { plate: 'MNO-7890', brand: 'DAF', model: 'XF', year: 2023, currentMileage: 45000, status: 'active' },
        { plate: 'PQR-1122', brand: 'Iveco', model: 'Daily', year: 2024, currentMileage: 5000, status: 'active' },
        { plate: 'STU-3344', brand: 'Volvo', model: 'VM', year: 2020, currentMileage: 200000, status: 'inactive' },
        { plate: 'VWX-5566', brand: 'Scania', model: 'P360', year: 2022, currentMileage: 98000, status: 'active' },
        { plate: 'YZA-7788', brand: 'Mercedes-Benz', model: 'Actros', year: 2023, currentMileage: 60000, status: 'active' },
        { plate: 'BCD-9900', brand: 'MAN', model: 'TGX', year: 2021, currentMileage: 150000, status: 'maintenance' },
      ];

      log(`Criando ${vehicleData.length} veículos...`);
      for (const v of vehicleData) {
        const newVehicle = await addVehicle(v as any);
        createdVehicles.push(newVehicle);
        log(`[OK] Veículo criado: ${v.plate} (ID: ${newVehicle.id})`);
        // Pequeno delay para garantir ordem e não sobrecarregar
        await new Promise(r => setTimeout(r, 200));
      }

      // Abastecimentos (5 veículos, 2 cada)
      log("Registrando abastecimentos...");
      const fuelRecords = [];
      for (let i = 0; i < 5; i++) {
        const v = createdVehicles[i];
        if (!v) continue;
        
        // Abastecimento 1
        const f1 = await addFuelRecord({
          vehicleId: v.id,
          date: new Date(),
          liters: 100,
          pricePerLiter: 6.50,
          mileage: v.currentMileage + 100,
          fuelType: 'diesel'
        });
        fuelRecords.push(f1);
        log(`[OK] Abastecimento 1 para ${v.plate}: R$ ${f1.totalCost.toFixed(2)}`);

        // Abastecimento 2
        const f2 = await addFuelRecord({
          vehicleId: v.id,
          date: new Date(),
          liters: 150,
          pricePerLiter: 6.45,
          mileage: v.currentMileage + 500,
          fuelType: 'diesel'
        });
        fuelRecords.push(f2);
        log(`[OK] Abastecimento 2 para ${v.plate}: R$ ${f2.totalCost.toFixed(2)}`);
      }

      // Ordens de Serviço (3)
      log("Registrando ordens de serviço...");
      for (let i = 0; i < 3; i++) {
        const v = createdVehicles[i + 5]; // Usar outros veículos
        if (!v) continue;

        await addServiceRecord({
          vehicleId: v.id,
          date: new Date(),
          description: 'Manutenção Preventiva Teste',
          cost: 1500.00,
          mileage: v.currentMileage,
          serviceType: 'preventive'
        });
        log(`[OK] Serviço registrado para ${v.plate}: R$ 1500.00`);
      }

      // Despesas (4)
      log("Registrando despesas...");
      const expenseRecords = [];
      for (let i = 0; i < 4; i++) {
        const v = createdVehicles[createdVehicles.length - 1 - i]; // Usar últimos
        if (!v) continue;

        const exp = await addExpenseRecord({
          vehicleId: v.id,
          date: new Date(),
          description: 'Pedágio Teste',
          cost: 50.00,
          category: 'toll'
        });
        expenseRecords.push(exp);
        log(`[OK] Despesa registrada para ${v.plate}: R$ 50.00`);
      }

      // 2. Modificação
      log("--- FASE 2: MODIFICAÇÃO ---");
      // Alterar km
      if (createdVehicles[0]) {
        await updateVehicle(createdVehicles[0].id, { currentMileage: createdVehicles[0].currentMileage + 1000 });
        log(`[OK] Km do veículo ${createdVehicles[0].plate} atualizado (+1000km).`);
      }
      if (createdVehicles[1]) {
        await updateVehicle(createdVehicles[1].id, { currentMileage: createdVehicles[1].currentMileage + 2000 });
        log(`[OK] Km do veículo ${createdVehicles[1].plate} atualizado (+2000km).`);
      }

      // Alterar custo abastecimento
      const fuelToUpdate = fuelRecords[0];
      if (fuelToUpdate) {
        await updateFuelRecord(fuelToUpdate.id, {
            ...fuelToUpdate,
            pricePerLiter: 7.00, // Aumento
            vehicleId: fuelToUpdate.vehicleId
        });
        log(`[OK] Abastecimento (ID: ${fuelToUpdate.id}) atualizado: Preço/L de R$ ${fuelToUpdate.pricePerLiter} para R$ 7.00.`);
      }

      // 3. Limpeza
      log("--- FASE 3: DELEÇÃO ---");
      // Excluir veículo com registros (Vamos pegar um que TEM registros, ex: index 0 tem combustivel)
      const vehicleToDelete = createdVehicles[0];
      if (vehicleToDelete) {
        log(`Tentando excluir veículo ${vehicleToDelete.plate} (com abastecimentos)...`);
        await deleteVehicle(vehicleToDelete.id);
        log(`[OK] Veículo ${vehicleToDelete.plate} excluído com sucesso. Registros em cascata devem ter sido removidos.`);
      }

      // Excluir despesa
      const expenseToDelete = expenseRecords[0];
      if (expenseToDelete) {
        await deleteExpenseRecord(expenseToDelete.id);
        log(`[OK] Despesa (ID: ${expenseToDelete.id}) excluída com sucesso.`);
      }

      log("--- TESTE CONCLUÍDO ---");
      log("RELATÓRIO DE AÇÕES:");
      log(`- Veículos criados: 10`);
      log(`- Abastecimentos: 10`);
      log(`- Serviços: 3`);
      log(`- Despesas: 4`);
      log(`- Edições realizadas: 3`);
      log(`- Deleções realizadas: 2 (1 Veículo + Cascade, 1 Despesa)`);
      log("Por favor, acesse o Dashboard para confirmar os cálculos e exporte o CSV em /vehicles.");

    } catch (error) {
      log(`ERRO CRÍTICO: ${error}`);
      console.error(error);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
            <div>
                <h1 className="text-2xl font-bold">Ambiente de Simulação</h1>
                <p className="text-muted-foreground">Teste de Validação Final "Hands-on"</p>
            </div>
            <Button onClick={runSimulation} disabled={isRunning} size="lg">
                {isRunning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
                Executar Teste
            </Button>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Log de Execução</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="bg-slate-950 text-green-500 p-4 rounded-md font-mono text-sm h-[500px] overflow-y-auto shadow-inner border border-slate-800">
                    {logs.length === 0 ? (
                        <span className="text-slate-500">// Aguardando início da simulação... Clique em Executar Teste.</span>
                    ) : (
                        logs.map((l, i) => <div key={i} className="mb-1 border-b border-slate-900/50 pb-1 last:border-0">{l}</div>)
                    )}
                </div>
            </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
