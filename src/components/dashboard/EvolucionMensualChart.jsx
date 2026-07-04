import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export default function EvolucionMensualChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E1E7E4" vertical={false} />
        <XAxis dataKey="periodo" tick={{ fontSize: 12, fill: '#3C4A47' }} />
        <YAxis tick={{ fontSize: 12, fill: '#3C4A47' }} />
        <Tooltip
          formatter={(value) => [`${value} tCO₂e`, 'Emisiones']}
          contentStyle={{ borderRadius: 8, border: '1px solid #E1E7E4', fontSize: 13 }}
        />
        <Line type="monotone" dataKey="tco2e" stroke="#0F3D2E" strokeWidth={2.5} dot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
