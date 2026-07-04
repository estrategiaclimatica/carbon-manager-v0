import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function EmisionesPorFuenteChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} layout="vertical" margin={{ left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E1E7E4" horizontal={false} />
        <XAxis type="number" tick={{ fontSize: 12, fill: '#3C4A47' }} />
        <YAxis dataKey="fuente" type="category" width={140} tick={{ fontSize: 12, fill: '#3C4A47' }} />
        <Tooltip
          formatter={(value) => [`${value} tCO₂e`, 'Emisiones']}
          contentStyle={{ borderRadius: 8, border: '1px solid #E1E7E4', fontSize: 13 }}
        />
        <Bar dataKey="tco2e" fill="#1F9D6E" radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
