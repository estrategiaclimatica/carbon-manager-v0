-- =====================================================================
-- EC CARBON MANAGER — POLÍTICAS ROW LEVEL SECURITY (RLS)
-- Estrategia Climática
-- =====================================================================
-- Versión inicial funcional. Está pensada para el MVP y demostrar el
-- modelo de permisos. Antes de usar con clientes reales, revisar la
-- sección "ENDURECER SEGURIDAD" al final de este archivo.
-- =====================================================================

alter table empresas enable row level security;
alter table empresa_usuarios enable row level security;
alter table sedes enable row level security;
alter table fuentes_emision enable row level security;
alter table factores_emision enable row level security;
alter table registros_actividad enable row level security;
alter table respaldos enable row level security;
alter table resultados_emisiones enable row level security;
alter table observaciones_registro enable row level security;
alter table metas enable row level security;
alter table acciones_reduccion enable row level security;

-- -----------------------------------------------------------------
-- FUNCIONES AUXILIARES (security definer para evitar recursión de RLS)
-- -----------------------------------------------------------------

-- ¿El usuario actual es super_admin_ec o consultor_ec (staff de EC)?
create or replace function is_staff_ec(uid uuid)
returns boolean as $$
  select exists (
    select 1 from empresa_usuarios
    where user_id = uid
      and rol in ('super_admin_ec', 'consultor_ec')
      and estado = 'activo'
  );
$$ language sql security definer stable;

-- ¿El usuario actual es super_admin_ec?
create or replace function is_super_admin_ec(uid uuid)
returns boolean as $$
  select exists (
    select 1 from empresa_usuarios
    where user_id = uid
      and rol = 'super_admin_ec'
      and estado = 'activo'
  );
$$ language sql security definer stable;

-- ¿El usuario pertenece a la empresa indicada (con estado activo)?
create or replace function pertenece_a_empresa(uid uuid, eid uuid)
returns boolean as $$
  select exists (
    select 1 from empresa_usuarios
    where user_id = uid
      and empresa_id = eid
      and estado = 'activo'
  );
$$ language sql security definer stable;

-- ¿El usuario es admin_empresa de la empresa indicada?
create or replace function es_admin_empresa(uid uuid, eid uuid)
returns boolean as $$
  select exists (
    select 1 from empresa_usuarios
    where user_id = uid
      and empresa_id = eid
      and rol = 'admin_empresa'
      and estado = 'activo'
  );
$$ language sql security definer stable;

-- ¿El usuario puede cargar/editar datos en la empresa indicada?
create or replace function puede_cargar_en_empresa(uid uuid, eid uuid)
returns boolean as $$
  select exists (
    select 1 from empresa_usuarios
    where user_id = uid
      and empresa_id = eid
      and rol in ('admin_empresa', 'usuario_carga')
      and estado = 'activo'
  );
$$ language sql security definer stable;

-- -----------------------------------------------------------------
-- EMPRESAS
-- -----------------------------------------------------------------
create policy "empresas_select" on empresas for select
  using (
    is_staff_ec(auth.uid())
    or pertenece_a_empresa(auth.uid(), id)
  );

create policy "empresas_insert_staff" on empresas for insert
  with check (is_staff_ec(auth.uid()));

create policy "empresas_update_staff" on empresas for update
  using (is_staff_ec(auth.uid()));

-- -----------------------------------------------------------------
-- EMPRESA_USUARIOS
-- -----------------------------------------------------------------
create policy "empresa_usuarios_select" on empresa_usuarios for select
  using (
    is_staff_ec(auth.uid())
    or user_id = auth.uid()
    or es_admin_empresa(auth.uid(), empresa_id)
  );

create policy "empresa_usuarios_insert" on empresa_usuarios for insert
  with check (
    is_staff_ec(auth.uid())
    or es_admin_empresa(auth.uid(), empresa_id)
  );

create policy "empresa_usuarios_update" on empresa_usuarios for update
  using (
    is_staff_ec(auth.uid())
    or es_admin_empresa(auth.uid(), empresa_id)
  );

-- -----------------------------------------------------------------
-- SEDES
-- -----------------------------------------------------------------
create policy "sedes_select" on sedes for select
  using (
    is_staff_ec(auth.uid())
    or pertenece_a_empresa(auth.uid(), empresa_id)
  );

create policy "sedes_insert" on sedes for insert
  with check (
    is_staff_ec(auth.uid())
    or es_admin_empresa(auth.uid(), empresa_id)
  );

create policy "sedes_update" on sedes for update
  using (
    is_staff_ec(auth.uid())
    or es_admin_empresa(auth.uid(), empresa_id)
  );

-- -----------------------------------------------------------------
-- FUENTES_EMISION — catálogo global, lectura para todos los autenticados
-- -----------------------------------------------------------------
create policy "fuentes_select" on fuentes_emision for select
  using (auth.role() = 'authenticated');

create policy "fuentes_insert_staff" on fuentes_emision for insert
  with check (is_staff_ec(auth.uid()));

create policy "fuentes_update_staff" on fuentes_emision for update
  using (is_staff_ec(auth.uid()));

-- -----------------------------------------------------------------
-- FACTORES_EMISION — solo super_admin_ec gestiona, todos leen
-- -----------------------------------------------------------------
create policy "factores_select" on factores_emision for select
  using (auth.role() = 'authenticated');

create policy "factores_insert_super_admin" on factores_emision for insert
  with check (is_super_admin_ec(auth.uid()));

create policy "factores_update_super_admin" on factores_emision for update
  using (is_super_admin_ec(auth.uid()));

-- -----------------------------------------------------------------
-- REGISTROS_ACTIVIDAD
-- -----------------------------------------------------------------
create policy "registros_select" on registros_actividad for select
  using (
    is_staff_ec(auth.uid())
    or pertenece_a_empresa(auth.uid(), empresa_id)
  );

create policy "registros_insert" on registros_actividad for insert
  with check (
    is_staff_ec(auth.uid())
    or puede_cargar_en_empresa(auth.uid(), empresa_id)
  );

-- Usuarios de carga/admin_empresa solo editan mientras el registro está
-- en borrador u observado. El staff de EC puede editar en cualquier estado.
create policy "registros_update" on registros_actividad for update
  using (
    is_staff_ec(auth.uid())
    or (
      puede_cargar_en_empresa(auth.uid(), empresa_id)
      and estado in ('borrador', 'observado')
    )
  );

-- -----------------------------------------------------------------
-- RESPALDOS
-- -----------------------------------------------------------------
create policy "respaldos_select" on respaldos for select
  using (
    is_staff_ec(auth.uid())
    or pertenece_a_empresa(auth.uid(), empresa_id)
  );

create policy "respaldos_insert" on respaldos for insert
  with check (
    is_staff_ec(auth.uid())
    or puede_cargar_en_empresa(auth.uid(), empresa_id)
  );

-- -----------------------------------------------------------------
-- RESULTADOS_EMISIONES — visibles según la empresa del registro asociado
-- -----------------------------------------------------------------
create policy "resultados_select" on resultados_emisiones for select
  using (
    is_staff_ec(auth.uid())
    or exists (
      select 1 from registros_actividad r
      where r.id = registro_actividad_id
        and pertenece_a_empresa(auth.uid(), r.empresa_id)
    )
  );

create policy "resultados_insert" on resultados_emisiones for insert
  with check (
    is_staff_ec(auth.uid())
    or exists (
      select 1 from registros_actividad r
      where r.id = registro_actividad_id
        and puede_cargar_en_empresa(auth.uid(), r.empresa_id)
    )
  );

-- -----------------------------------------------------------------
-- OBSERVACIONES_REGISTRO
-- -----------------------------------------------------------------
create policy "observaciones_select" on observaciones_registro for select
  using (
    is_staff_ec(auth.uid())
    or exists (
      select 1 from registros_actividad r
      where r.id = registro_actividad_id
        and pertenece_a_empresa(auth.uid(), r.empresa_id)
    )
  );

-- Solo staff de EC (consultor_ec / super_admin_ec) puede crear observaciones
create policy "observaciones_insert_staff" on observaciones_registro for insert
  with check (is_staff_ec(auth.uid()));

-- -----------------------------------------------------------------
-- METAS / ACCIONES_REDUCCION (fase 2, dejamos política básica lista)
-- -----------------------------------------------------------------
create policy "metas_select" on metas for select
  using (is_staff_ec(auth.uid()) or pertenece_a_empresa(auth.uid(), empresa_id));

create policy "metas_write" on metas for all
  using (is_staff_ec(auth.uid()) or es_admin_empresa(auth.uid(), empresa_id));

create policy "acciones_select" on acciones_reduccion for select
  using (is_staff_ec(auth.uid()) or pertenece_a_empresa(auth.uid(), empresa_id));

create policy "acciones_write" on acciones_reduccion for all
  using (is_staff_ec(auth.uid()) or es_admin_empresa(auth.uid(), empresa_id));

-- =====================================================================
-- ENDURECER SEGURIDAD — notas para producción
-- =====================================================================
-- 1. Estas políticas asumen que empresa_usuarios.estado = 'activo' es la
--    única fuente de verdad del rol vigente. Auditar cambios de rol.
-- 2. Agregar política explícita para DELETE en cada tabla (por defecto,
--    sin política de delete, nadie puede borrar). Definir a propósito.
-- 3. Restringir "registros_update" para que un usuario_carga no pueda
--    reasignar el registro a otra sede/empresa (usar WITH CHECK además
--    de USING, comparando empresa_id antes/después).
-- 4. Añadir rate limiting o triggers de auditoría (tabla de logs) para
--    cambios de estado sensibles (validado, observado).
-- 5. Revisar que Supabase Storage tenga políticas equivalentes sobre el
--    bucket "respaldos" (carpeta por empresa_id, acceso solo a miembros).
-- 6. Considerar mover el cálculo de emisiones a una función/Edge Function
--    con SECURITY DEFINER para que el usuario nunca inserte resultados
--    manipulados directamente.
-- =====================================================================
