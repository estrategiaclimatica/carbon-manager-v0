import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const COLORES = ['#0F3D2E', '#1F9D6E', '#7FCDA8'];

export default function EmisionesPorAlcanceChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E1E7E4" vertical={false} />
        <XAxis dataKey="alcance" tick={{ fontSize: 12, fill: '#3C4A47' }} />
        <YAxis tick={{ fontSize: 12, fill: '#3C4A47' }} />
        <Tooltip
          formatter={(value) => [`${value} tCO₂e`, 'Emisiones']}
          contentStyle={{ borderRadius: 8, border: '1px solid #E1E7E4', fontSize: 13 }}
        />
        <Bar dataKey="tco2e" radius={[6, 6, 0, 0]}>
          {data.map((_, i) => (
            <Cell key={i} fill={COLORES[i % COLORES.length]} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
