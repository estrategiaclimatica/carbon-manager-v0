// Botón reutilizable con variantes de estilo.
export default function Button({ variant = 'primary', className = '', children, ...props }) {
  const base = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
  }[variant];

  return (
    <button className={`${base} ${className}`} {...props}>
      {children}
    </button>
  );
}
