-- =====================================================================
-- EC CARBON MANAGER — DATOS DEMO
-- Estrategia Climática
-- =====================================================================
-- Ejecutar DESPUÉS de 01_schema.sql y 02_rls_policies.sql.
-- Estos datos son solo para demostración comercial y pruebas del MVP.
-- Los factores de emisión son FICTICIOS y están claramente etiquetados;
-- deben reemplazarse por factores oficiales/validados antes de usar
-- con datos reales de un cliente.
-- =====================================================================

-- -----------------------------------------------------------------
-- 1. FUENTES DE EMISION (catálogo base)
-- -----------------------------------------------------------------
insert into fuentes_emision (nombre, alcance, categoria, unidad_base, descripcion) values
  ('Electricidad',               2, 'Energía eléctrica',    'kWh',   'Consumo de electricidad de red'),
  ('Gasolina',                   1, 'Combustibles fijos',   'litros','Combustible para generadores o equipos fijos'),
  ('Diésel',                     1, 'Combustibles fijos',   'litros','Combustible diésel para equipos fijos'),
  ('GLP',                        1, 'Combustibles fijos',   'kg',    'Gas licuado de petróleo'),
  ('Gas natural',                1, 'Combustibles fijos',   'm3',    'Gas natural para calderas u hornos'),
  ('Vehículos propios gasolina', 1, 'Flota vehicular',      'litros','Combustible de vehículos propios a gasolina'),
  ('Vehículos propios diésel',   1, 'Flota vehicular',      'litros','Combustible de vehículos propios a diésel'),
  ('Viajes aéreos',              3, 'Viajes de negocio',    'km',    'Distancia recorrida en viajes aéreos de trabajo'),
  ('Viajes terrestres',          3, 'Viajes de negocio',    'km',    'Distancia recorrida en viajes terrestres externos'),
  ('Residuos comunes',           3, 'Gestión de residuos',  'kg',    'Residuos sólidos enviados a relleno sanitario'),
  ('Residuos reciclados',        3, 'Gestión de residuos',  'kg',    'Residuos separados para reciclaje'),
  ('Papel',                      3, 'Consumo de insumos',   'kg',    'Consumo de papel de oficina'),
  ('Refrigerante R-410A',        1, 'Refrigerantes',        'kg',    'Recarga de refrigerante R-410A en equipos de aire acondicionado'),
  ('Refrigerante R-134a',        1, 'Refrigerantes',        'kg',    'Recarga de refrigerante R-134a en equipos de refrigeración')
on conflict do nothing;

-- -----------------------------------------------------------------
-- 2. FACTORES DE EMISION DEMO (año 2026, Bolivia)
-- Todos marcados explícitamente como demo en fuente_bibliografica.
-- -----------------------------------------------------------------
insert into factores_emision (fuente_emision_id, pais, anio, factor, unidad_actividad, unidad_emision, fuente_bibliografica, version, estado)
select id, 'Bolivia', 2026, v.factor, v.unidad_actividad, 'kgCO2e/unidad',
       'Factor demo, reemplazar por factor oficial o validado por Estrategia Climática.',
       'demo-v1', 'activo'
from fuentes_emision fe
join (values
  ('Electricidad',               0.35,  'kWh'),
  ('Gasolina',                   2.31,  'litros'),
  ('Diésel',                     2.68,  'litros'),
  ('GLP',                        2.98,  'kg'),
  ('Gas natural',                2.02,  'm3'),
  ('Vehículos propios gasolina', 2.31,  'litros'),
  ('Vehículos propios diésel',   2.68,  'litros'),
  ('Viajes aéreos',              0.15,  'km'),
  ('Viajes terrestres',          0.12,  'km'),
  ('Residuos comunes',           0.45,  'kg'),
  ('Residuos reciclados',        0.02,  'kg'),
  ('Papel',                      0.90,  'kg'),
  ('Refrigerante R-410A',        2088.0,'kg'),
  ('Refrigerante R-134a',        1430.0,'kg')
) as v(nombre, factor, unidad_actividad) on v.nombre = fe.nombre
on conflict do nothing;

-- -----------------------------------------------------------------
-- 3. EMPRESA DEMO
-- -----------------------------------------------------------------
insert into empresas (id, nombre, nit, sector, pais, ciudad, anio_base, numero_empleados, plan, estado)
values (
  '00000000-0000-0000-0000-000000000001',
  'Banco Demo Sostenible',
  '1234567021',
  'Servicios financieros',
  'Bolivia',
  'La Paz',
  2026,
  850,
  'profesional',
  'activa'
)
on conflict (id) do nothing;

-- -----------------------------------------------------------------
-- 4. SEDES DEMO
-- -----------------------------------------------------------------
insert into sedes (id, empresa_id, nombre, tipo_sede, ciudad, direccion, area_m2, numero_trabajadores, responsable, estado) values
  ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001', 'Oficina Central La Paz', 'oficina', 'La Paz', 'Av. Arce 2000', 3200, 420, 'María Fernández', 'activa'),
  ('00000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000001', 'Agencia Santa Cruz', 'agencia', 'Santa Cruz de la Sierra', 'Av. San Martín 550', 850, 210, 'Jorge Rocha', 'activa'),
  ('00000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000001', 'Agencia Cochabamba', 'agencia', 'Cochabamba', 'Av. Ayacucho 320', 640, 220, 'Lucía Paz', 'activa')
on conflict (id) do nothing;

-- -----------------------------------------------------------------
-- 5. REGISTROS DE ACTIVIDAD DEMO (enero, febrero, marzo 2026)
-- created_by se deja NULL aquí; en producción corresponde al usuario que
-- crea el registro. Ajustar si se requiere un usuario demo específico.
-- -----------------------------------------------------------------
insert into registros_actividad (empresa_id, sede_id, fuente_emision_id, periodo_mes, periodo_anio, cantidad, unidad, costo, descripcion, estado)
select
  '00000000-0000-0000-0000-000000000001',
  s.sede_id::uuid,
  fe.id,
  s.mes,
  2026,
  s.cantidad,
  s.unidad,
  s.costo,
  'Registro demo generado para pruebas del MVP',
  'validado'
from (values
  -- sede, fuente, mes, cantidad, unidad, costo
  ('00000000-0000-0000-0000-000000000011', 'Electricidad', 1, 18500, 'kWh', 22200),
  ('00000000-0000-0000-0000-000000000011', 'Electricidad', 2, 17800, 'kWh', 21360),
  ('00000000-0000-0000-0000-000000000011', 'Electricidad', 3, 19200, 'kWh', 23040),
  ('00000000-0000-0000-0000-000000000011', 'Papel', 1, 180, 'kg', 1440),
  ('00000000-0000-0000-0000-000000000011', 'Papel', 2, 165, 'kg', 1320),
  ('00000000-0000-0000-0000-000000000011', 'Viajes aéreos', 1, 3200, 'km', 4800),
  ('00000000-0000-0000-0000-000000000011', 'Residuos comunes', 3, 420, 'kg', 0),
  ('00000000-0000-0000-0000-000000000012', 'Electricidad', 1, 6200, 'kWh', 7440),
  ('00000000-0000-0000-0000-000000000012', 'Electricidad', 2, 5950, 'kWh', 7140),
  ('00000000-0000-0000-0000-000000000012', 'Electricidad', 3, 6400, 'kWh', 7680),
  ('00000000-0000-0000-0000-000000000012', 'Vehículos propios gasolina', 2, 340, 'litros', 4760),
  ('00000000-0000-0000-0000-000000000012', 'Viajes terrestres', 3, 1800, 'km', 900),
  ('00000000-0000-0000-0000-000000000013', 'Electricidad', 1, 4800, 'kWh', 5760),
  ('00000000-0000-0000-0000-000000000013', 'Electricidad', 2, 4650, 'kWh', 5580),
  ('00000000-0000-0000-0000-000000000013', 'Electricidad', 3, 4900, 'kWh', 5880),
  ('00000000-0000-0000-0000-000000000013', 'Diésel', 1, 90, 'litros', 990),
  ('00000000-0000-0000-0000-000000000013', 'Residuos reciclados', 3, 95, 'kg', 0)
) as s(sede_id, fuente_nombre, mes, cantidad, unidad, costo)
join fuentes_emision fe on fe.nombre = s.fuente_nombre;

-- -----------------------------------------------------------------
-- 6. RESULTADOS DE EMISIONES DEMO
-- Calculados aquí en SQL replicando la fórmula: cantidad * factor
-- (en la app real este cálculo se genera automáticamente al validar).
-- -----------------------------------------------------------------
insert into resultados_emisiones (registro_actividad_id, factor_emision_id, emisiones_kgco2e, emisiones_tco2e)
select
  r.id,
  f.id,
  round(r.cantidad * f.factor, 2) as kg,
  round((r.cantidad * f.factor) / 1000, 4) as ton
from registros_actividad r
join factores_emision f
  on f.fuente_emision_id = r.fuente_emision_id
 and f.anio = r.periodo_anio
 and f.estado = 'activo'
where r.empresa_id = '00000000-0000-0000-0000-000000000001';

-- =====================================================================
-- FIN DE DATOS DEMO
-- Recuerda crear manualmente, desde Supabase Auth, al menos un usuario
-- y vincularlo en empresa_usuarios, por ejemplo:
--
-- insert into empresa_usuarios (user_id, empresa_id, rol)
-- values ('<uuid-del-usuario-creado-en-auth>', '00000000-0000-0000-0000-000000000001', 'admin_empresa');
-- =====================================================================
