import { z } from 'zod';

// Esquemas de validación con Zod, usados junto a react-hook-form.

export const empresaSchema = z.object({
  nombre: z.string().min(2, 'El nombre es obligatorio'),
  nit: z.string().optional().or(z.literal('')),
  sector: z.string().optional().or(z.literal('')),
  pais: z.string().min(2, 'El país es obligatorio'),
  ciudad: z.string().optional().or(z.literal('')),
  anio_base: z.coerce.number().int().min(2000).max(2100).optional(),
  numero_empleados: z.coerce.number().int().min(0).optional(),
  plan: z.enum(['inicial', 'profesional', 'premium']),
});

export const sedeSchema = z.object({
  nombre: z.string().min(2, 'El nombre de la sede es obligatorio'),
  tipo_sede: z.enum(['oficina', 'planta', 'almacen', 'sucursal', 'agencia', 'taller', 'otro']),
  ciudad: z.string().optional().or(z.literal('')),
  direccion: z.string().optional().or(z.literal('')),
  area_m2: z.coerce.number().min(0).optional(),
  numero_trabajadores: z.coerce.number().int().min(0).optional(),
  responsable: z.string().optional().or(z.literal('')),
});

export const factorSchema = z.object({
  fuente_emision_id: z.string().uuid('Selecciona una fuente de emisión'),
  pais: z.string().min(2),
  anio: z.coerce.number().int().min(2000).max(2100),
  factor: z.coerce.number().positive('El factor debe ser mayor a cero'),
  unidad_actividad: z.string().min(1, 'La unidad de actividad es obligatoria'),
  unidad_emision: z.string().min(1),
  fuente_bibliografica: z.string().optional().or(z.literal('')),
  version: z.string().optional().or(z.literal('')),
});

export const registroSchema = z.object({
  sede_id: z.string().uuid('Selecciona una sede'),
  fuente_emision_id: z.string().uuid('Selecciona una fuente de emisión'),
  periodo_mes: z.coerce.number().int().min(1, 'Mes inválido').max(12, 'Mes inválido'),
  periodo_anio: z.coerce.number().int().min(2000).max(2100),
  cantidad: z.coerce.number().positive('La cantidad debe ser mayor a cero'),
  unidad: z.string().min(1, 'La unidad es obligatoria'),
  costo: z.coerce.number().min(0).optional(),
  descripcion: z.string().optional().or(z.literal('')),
});

export const loginSchema = z.object({
  email: z.string().email('Ingresa un correo válido'),
  password: z.string().min(6, 'La contraseña debe tener al menos 6 caracteres'),
});
