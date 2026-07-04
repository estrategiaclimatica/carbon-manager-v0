export default function KpiCard({ label, value, sublabel, accent = false }) {
  return (
    <div className={`card p-4 ${accent ? 'bg-ec-dark' : ''}`}>
      <p className={`text-xs font-medium ${accent ? 'text-ec-emerald100' : 'text-ec-slate/60'}`}>{label}</p>
      <p className={`text-2xl font-semibold mt-1 ${accent ? 'text-white' : 'text-ec-dark'}`}>{value}</p>
      {sublabel && (
        <p className={`text-xs mt-1 ${accent ? 'text-ec-emerald100/80' : 'text-ec-slate/50'}`}>{sublabel}</p>
      )}
    </div>
  );
}
