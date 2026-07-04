import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORES = ['#0F3D2E', '#1F9D6E', '#7FCDA8'];

export default function DistribucionAlcanceChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="tco2e" nameKey="alcance" outerRadius={90} label>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORES[i % COLORES.length]} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => [`${value} tCO₂e`, 'Emisiones']}
          contentStyle={{ borderRadius: 8, border: '1px solid #E1E7E4', fontSize: 13 }}
        />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
