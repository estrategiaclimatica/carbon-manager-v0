import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { registroSchema } from '../../utils/validators';
import { nombreMes } from '../../utils/formatters';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';

const MESES = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: nombreMes(i + 1) }));

export default function RegistroForm({ initialValues, sedes, fuentes, onSubmit, onCancel, saving }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registroSchema),
    defaultValues: initialValues ?? { periodo_anio: 2026, periodo_mes: new Date().getMonth() + 1 },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Sede"
          placeholder="Selecciona una sede"
          error={errors.sede_id?.message}
          options={sedes.map((s) => ({ value: s.id, label: s.nombre }))}
          {...register('sede_id')}
        />
        <Select
          label="Fuente de emisión"
          placeholder="Selecciona una fuente"
          error={errors.fuente_emision_id?.message}
          options={fuentes.map((f) => ({ value: f.id, label: `${f.nombre} (Alcance ${f.alcance})` }))}
          {...register('fuente_emision_id')}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Select label="Mes" options={MESES} error={errors.periodo_mes?.message} {...register('periodo_mes')} />
        <Input label="Año" type="number" error={errors.periodo_anio?.message} {...register('periodo_anio')} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Cantidad" type="number" step="any" error={errors.cantidad?.message} {...register('cantidad')} />
        <Input label="Unidad" placeholder="kWh, litros, kg…" error={errors.unidad?.message} {...register('unidad')} />
      </div>
      <Input label="Costo (opcional)" type="number" step="any" {...register('costo')} />
      <div>
        <label className="label-field">Descripción / observación</label>
        <textarea className="input-field" rows={3} {...register('descripcion')} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancelar</Button>
        <Button type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar borrador'}</Button>
      </div>
    </form>
  );
}
