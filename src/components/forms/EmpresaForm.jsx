import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { empresaSchema } from '../../utils/validators';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

export default function EmpresaForm({ initialValues, onSubmit, onCancel, saving }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(empresaSchema),
    defaultValues: initialValues ?? { pais: 'Bolivia', plan: 'inicial' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Nombre de la empresa" error={errors.nombre?.message} {...register('nombre')} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="NIT" {...register('nit')} />
        <Input label="Sector" {...register('sector')} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="País" error={errors.pais?.message} {...register('pais')} />
        <Input label="Ciudad principal" {...register('ciudad')} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Año base" type="number" {...register('anio_base')} />
        <Input label="Número de empleados" type="number" {...register('numero_empleados')} />
      </div>
      <Select
        label="Plan contratado"
        {...register('plan')}
        options={[
          { value: 'inicial', label: 'Inicial' },
          { value: 'profesional', label: 'Profesional' },
          { value: 'premium', label: 'Premium' },
        ]}
      />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
      </div>
    </form>
  );
}
