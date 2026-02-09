import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface MonthlyCostChartProps {
  data: {
    name: string;
    total: number;
    fuel: number;
    service: number;
    expense: number;
  }[];
}

export function MonthlyCostChart({ data }: MonthlyCostChartProps) {
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  if (data.every(d => d.total === 0)) {
    return (
      <div className="flex items-center justify-center h-[250px] text-muted-foreground">
        Sem dados para exibir
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart
        data={data.slice().reverse()}
        margin={{
          top: 20,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
        <XAxis 
          dataKey="name" 
          stroke="hsl(var(--muted-foreground))" 
          fontSize={12} 
          tickLine={false} 
          axisLine={false} 
        />
        <YAxis 
          stroke="hsl(var(--muted-foreground))" 
          fontSize={12} 
          tickLine={false} 
          axisLine={false} 
          tickFormatter={(value) => `R$ ${value}`}
        />
        <Tooltip
          formatter={(value: number) => formatCurrency(value)}
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
          }}
          cursor={{ fill: 'hsl(var(--muted)/0.2)' }}
        />
        <Legend />
        <Bar 
          dataKey="fuel" 
          name="Combustível" 
          stackId="a" 
          fill="hsl(142, 71%, 45%)" 
          radius={[0, 0, 4, 4]}
        />
        <Bar 
          dataKey="service" 
          name="Serviços" 
          stackId="a" 
          fill="hsl(24, 95%, 53%)" 
        />
        <Bar 
          dataKey="expense" 
          name="Despesas" 
          stackId="a" 
          fill="hsl(0, 84%, 60%)" 
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}
