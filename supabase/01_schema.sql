-- =====================================================================
-- EC CARBON MANAGER — ESQUEMA DE BASE DE DATOS
-- Estrategia Climática
-- =====================================================================
-- Este script crea todas las tablas del MVP en Supabase (PostgreSQL).
-- Ejecutar en el SQL Editor de Supabase, en orden, de arriba hacia abajo.
-- =====================================================================

create extension if not exists "uuid-ossp";

-- -----------------------------------------------------------------
-- EMPRESAS
-- -----------------------------------------------------------------
create table if not exists empresas (
  id uuid primary key default uuid_generate_v4(),
  nombre text not null,
  nit text,
  sector text,
  pais text default 'Bolivia',
  ciudad text,
  anio_base integer,
  numero_empleados integer,
  plan text default 'inicial' check (plan in ('inicial', 'profesional', 'premium')),
  estado text default 'activa' check (estado in ('activa', 'inactiva')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- -----------------------------------------------------------------
-- EMPRESA_USUARIOS — relación usuario <-> empresa con rol
-- -----------------------------------------------------------------
create table if not exists empresa_usuarios (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  empresa_id uuid references empresas(id) on delete cascade,
  rol text not null check (
    rol in ('super_admin_ec', 'consultor_ec', 'admin_empresa', 'usuario_carga', 'usuario_lectura')
  ),
  estado text default 'activo' check (estado in ('activo', 'inactivo')),
  created_at timestamptz default now(),
  unique (user_id, empresa_id)
);

-- Nota: para roles super_admin_ec / consultor_ec, empresa_id puede ser NULL
-- (acceso global) o apuntar a una empresa específica si se maneja asignación
-- por cliente. En este MVP se asume acceso global cuando empresa_id es NULL.

-- -----------------------------------------------------------------
-- SEDES
-- -----------------------------------------------------------------
create table if not exists sedes (
  id uuid primary key default uuid_generate_v4(),
  empresa_id uuid references empresas(id) on delete cascade not null,
  nombre text not null,
  tipo_sede text check (
    tipo_sede in ('oficina', 'planta', 'almacen', 'sucursal', 'agencia', 'taller', 'otro')
  ),
  ciudad text,
  direccion text,
  area_m2 numeric,
  numero_trabajadores integer,
  responsable text,
  estado text default 'activa' check (estado in ('activa', 'inactiva')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- -----------------------------------------------------------------
-- FUENTES DE EMISION (catálogo)
-- -----------------------------------------------------------------
create table if not exists fuentes_emision (
  id uuid primary key default uuid_generate_v4(),
  nombre text not null,
  alcance integer not null check (alcance in (1, 2, 3)),
  categoria text,
  unidad_base text,
  descripcion text,
  estado text default 'activa' check (estado in ('activa', 'inactiva')),
  created_at timestamptz default now()
);

-- -----------------------------------------------------------------
-- FACTORES DE EMISION
-- -----------------------------------------------------------------
create table if not exists factores_emision (
  id uuid primary key default uuid_generate_v4(),
  fuente_emision_id uuid references fuentes_emision(id) on delete cascade not null,
  pais text default 'Bolivia',
  anio integer not null,
  factor numeric not null,
  unidad_actividad text not null,
  unidad_emision text default 'kgCO2e/unidad',
  fuente_bibliografica text,
  version text,
  estado text default 'activo' check (estado in ('activo', 'inactivo')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- -----------------------------------------------------------------
-- REGISTROS DE ACTIVIDAD (consumos mensuales)
-- -----------------------------------------------------------------
create table if not exists registros_actividad (
  id uuid primary key default uuid_generate_v4(),
  empresa_id uuid references empresas(id) on delete cascade not null,
  sede_id uuid references sedes(id) on delete cascade not null,
  fuente_emision_id uuid references fuentes_emision(id) not null,
  periodo_mes integer not null check (periodo_mes between 1 and 12),
  periodo_anio integer not null check (periodo_anio between 2000 and 2100),
  cantidad numeric not null check (cantidad > 0),
  unidad text not null,
  costo numeric,
  descripcion text,
  estado text default 'borrador' check (
    estado in ('borrador', 'pendiente_revision', 'observado', 'validado', 'incluido_reporte')
  ),
  created_by uuid references auth.users(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- -----------------------------------------------------------------
-- RESPALDOS (archivos de soporte de un registro)
-- -----------------------------------------------------------------
create table if not exists respaldos (
  id uuid primary key default uuid_generate_v4(),
  registro_actividad_id uuid references registros_actividad(id) on delete cascade not null,
  empresa_id uuid references empresas(id) on delete cascade not null,
  archivo_nombre text not null,
  archivo_tipo text,
  storage_path text not null,
  archivo_url text,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

-- -----------------------------------------------------------------
-- RESULTADOS DE EMISIONES (cálculo derivado de un registro)
-- -----------------------------------------------------------------
create table if not exists resultados_emisiones (
  id uuid primary key default uuid_generate_v4(),
  registro_actividad_id uuid references registros_actividad(id) on delete cascade not null,
  factor_emision_id uuid references factores_emision(id) not null,
  emisiones_kgco2e numeric not null,
  emisiones_tco2e numeric not null,
  calculado_en timestamptz default now()
);

-- -----------------------------------------------------------------
-- OBSERVACIONES DE REGISTRO (histórico de revisión técnica)
-- -----------------------------------------------------------------
create table if not exists observaciones_registro (
  id uuid primary key default uuid_generate_v4(),
  registro_actividad_id uuid references registros_actividad(id) on delete cascade not null,
  observacion text not null,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

-- -----------------------------------------------------------------
-- METAS (fase 2 — creada para no requerir migración futura)
-- -----------------------------------------------------------------
create table if not exists metas (
  id uuid primary key default uuid_generate_v4(),
  empresa_id uuid references empresas(id) on delete cascade not null,
  nombre text,
  descripcion text,
  anio_base integer,
  valor_base_tco2e numeric,
  valor_objetivo_tco2e numeric,
  fecha_objetivo date,
  estado text default 'activa',
  created_at timestamptz default now()
);

-- -----------------------------------------------------------------
-- ACCIONES DE REDUCCION (fase 2)
-- -----------------------------------------------------------------
create table if not exists acciones_reduccion (
  id uuid primary key default uuid_generate_v4(),
  empresa_id uuid references empresas(id) on delete cascade not null,
  sede_id uuid references sedes(id),
  nombre text,
  descripcion text,
  fuente_emision_id uuid references fuentes_emision(id),
  costo_estimado numeric,
  reduccion_estimada_tco2e numeric,
  responsable text,
  fecha_inicio date,
  fecha_fin date,
  estado text default 'planificada',
  created_at timestamptz default now()
);

-- -----------------------------------------------------------------
-- INDICES para acelerar filtros comunes del dashboard y reportes
-- -----------------------------------------------------------------
create index if not exists idx_registros_empresa on registros_actividad(empresa_id);
create index if not exists idx_registros_sede on registros_actividad(sede_id);
create index if not exists idx_registros_periodo on registros_actividad(periodo_anio, periodo_mes);
create index if not exists idx_registros_estado on registros_actividad(estado);
create index if not exists idx_factores_fuente_anio on factores_emision(fuente_emision_id, anio);
create index if not exists idx_empresa_usuarios_user on empresa_usuarios(user_id);
create index if not exists idx_resultados_registro on resultados_emisiones(registro_actividad_id);

-- -----------------------------------------------------------------
-- STORAGE — bucket para respaldos de consumo
-- Ejecutar una sola vez (o crear el bucket desde la UI de Supabase)
-- -----------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('respaldos', 'respaldos', false)
on conflict (id) do nothing;
