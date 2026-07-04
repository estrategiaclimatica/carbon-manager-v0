import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { sedeSchema } from '../../utils/validators';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

const TIPOS_SEDE = [
  { value: 'oficina', label: 'Oficina' },
  { value: 'planta', label: 'Planta' },
  { value: 'almacen', label: 'Almacén' },
  { value: 'sucursal', label: 'Sucursal' },
  { value: 'agencia', label: 'Agencia' },
  { value: 'taller', label: 'Taller' },
  { value: 'otro', label: 'Otro' },
];

export default function SedeForm({ initialValues, onSubmit, onCancel, saving }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(sedeSchema),
    defaultValues: initialValues ?? { tipo_sede: 'oficina' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Nombre de la sede" error={errors.nombre?.message} {...register('nombre')} />
      <Select label="Tipo de sede" options={TIPOS_SEDE} {...register('tipo_sede')} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Ciudad" {...register('ciudad')} />
        <Input label="Responsable" {...register('responsable')} />
      </div>
      <Input label="Dirección" {...register('direccion')} />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Área (m²)" type="number" {...register('area_m2')} />
        <Input label="Número de trabajadores" type="number" {...register('numero_trabajadores')} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
      </div>
    </form>
  );
}
