import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORES = ['#0F3D2E', '#1F9D6E', '#7FCDA8', '#B7E4CE', '#3C4A47'];

export default function EmisionesPorSedeChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart>
        <Pie data={data} dataKey="tco2e" nameKey="sede" innerRadius={55} outerRadius={90} paddingAngle={2}>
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
