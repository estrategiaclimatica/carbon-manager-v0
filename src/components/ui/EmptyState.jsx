export default function EmptyState({ title, description, action }) {
  return (
    <div className="text-center py-12 px-4">
      <p className="text-sm font-medium text-ec-dark">{title}</p>
      {description && <p className="text-sm text-ec-slate/60 mt-1">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
