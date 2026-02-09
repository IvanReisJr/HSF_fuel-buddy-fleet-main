import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface CostChartProps {
  data: {
    fuel: number;
    services: number;
    expenses: number;
  };
}

export function CostChart({ data }: CostChartProps) {
  const chartData = [
    { name: 'Combustível', value: data.fuel, color: 'hsl(142, 71%, 45%)' }, // Emerald-600
    { name: 'Serviços', value: data.services, color: 'hsl(24, 95%, 53%)' }, // Orange-500
    { name: 'Despesas', value: data.expenses, color: 'hsl(0, 84%, 60%)' },  // Red-500
  ].filter(item => item.value > 0);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-[250px] text-muted-foreground">
        Sem dados para exibir
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart>
        <Pie
          data={chartData}
          cx="40%"
          cy="50%"
          innerRadius={60}
          outerRadius={80}
          paddingAngle={4}
          dataKey="value"
        >
          {chartData.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value: number) => {
            const total = chartData.reduce((acc, item) => acc + item.value, 0);
            const percent = ((value / total) * 100).toFixed(1);
            return [`${formatCurrency(value)} (${percent}%)`, ''];
          }}
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
          }}
        />
        <Legend
          layout="vertical"
          verticalAlign="middle"
          align="right"
          wrapperStyle={{ paddingLeft: '20px' }}
          formatter={(value) => {
            const item = chartData.find(d => d.name === value);
            const total = chartData.reduce((acc, d) => acc + d.value, 0);
            const percent = item ? ((item.value / total) * 100).toFixed(0) : 0;
            return (
              <span className="text-sm text-foreground">{value} {percent}%</span>
            );
          }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
