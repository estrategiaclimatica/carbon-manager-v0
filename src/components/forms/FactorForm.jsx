import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { factorSchema } from '../../utils/validators';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

export default function FactorForm({ initialValues, fuentes, onSubmit, onCancel, saving }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(factorSchema),
    defaultValues: initialValues ?? { pais: 'Bolivia', anio: 2026, unidad_emision: 'kgCO2e/unidad' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Select
        label="Fuente de emisión"
        placeholder="Selecciona una fuente"
        error={errors.fuente_emision_id?.message}
        options={fuentes.map((f) => ({ value: f.id, label: `${f.nombre} (Alcance ${f.alcance})` }))}
        {...register('fuente_emision_id')}
      />
      <div className="grid grid-cols-2 gap-4">
        <Input label="País" error={errors.pais?.message} {...register('pais')} />
        <Input label="Año" type="number" error={errors.anio?.message} {...register('anio')} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Factor" type="number" step="any" error={errors.factor?.message} {...register('factor')} />
        <Input label="Unidad de actividad" error={errors.unidad_actividad?.message} {...register('unidad_actividad')} />
      </div>
      <Input label="Unidad de emisión" error={errors.unidad_emision?.message} {...register('unidad_emision')} />
      <Input label="Fuente bibliográfica" placeholder='Ej. "Factor demo, reemplazar por factor oficial"' {...register('fuente_bibliografica')} />
      <Input label="Versión" {...register('version')} />
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar'}</Button>
      </div>
    </form>
  );
}
