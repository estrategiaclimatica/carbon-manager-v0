# EC Carbon Manager

MVP funcional de una plataforma SaaS para que empresas registren consumos
mensuales, calculen su huella de carbono organizacional y visualicen sus
emisiones en un dashboard. Construido para **Estrategia Climática**.

> Esta versión **no incorpora inteligencia artificial**. Es una plataforma
> estructurada con formularios, cálculos, base de datos, dashboard, gestión
> de usuarios y reportes simples, tal como fue solicitada.

## Stack

- React + Vite
- Supabase (Auth, PostgreSQL, Storage)
- Tailwind CSS
- React Hook Form + Zod
- TanStack Table
- Recharts

## 1. Configurar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. En el **SQL Editor**, ejecuta en orden los archivos de la carpeta `supabase/`:
   1. `01_schema.sql` — crea todas las tablas e índices, y el bucket de Storage `respaldos`.
   2. `02_rls_policies.sql` — habilita RLS y crea las políticas iniciales por rol.
   3. `03_seed_demo.sql` — carga datos demo (empresa, sedes, fuentes, factores y registros de ejemplo).
3. Ve a **Authentication > Users** y crea al menos un usuario (por ejemplo, tu correo).
4. Copia el UUID de ese usuario y vincúlalo a la empresa demo ejecutando en el SQL Editor:

```sql
insert into empresa_usuarios (user_id, empresa_id, rol)
values ('<uuid-del-usuario>', '00000000-0000-0000-0000-000000000001', 'admin_empresa');
```

   Usa el rol que quieras probar: `super_admin_ec`, `consultor_ec`, `admin_empresa`,
   `usuario_carga` o `usuario_lectura`. Para roles `super_admin_ec` / `consultor_ec`
   puedes dejar `empresa_id` en `NULL` para simular acceso global (ajusta el insert).

5. Ve a **Settings > API** y copia la **Project URL** y la **anon public key**.

## 2. Configurar el proyecto localmente

```bash
cp .env.example .env
# Edita .env y pega tu URL y anon key de Supabase

npm install
npm run dev
```

La app quedará disponible en `http://localhost:5173`. Inicia sesión con el
usuario que creaste en el paso anterior.

## 3. Estructura del proyecto

```
src/
  components/
    layout/     Sidebar, Header, DashboardLayout
    ui/         Button, Card, Table, Modal, Badge, Input, Select…
    dashboard/  KPIs y gráficos (Recharts)
    forms/      Formularios de cada módulo (React Hook Form + Zod)
  pages/        Una página por módulo (Dashboard, Empresas, Sedes, Registros…)
  services/     Toda la comunicación con Supabase, agrupada por dominio
  hooks/        useAuth (sesión + rol + empresa activa), useRegistros…
  utils/        Cálculo de emisiones, exportación CSV, formatters, validators, roles
  routes/       Definición de rutas y protección por rol
supabase/       Scripts SQL: esquema, RLS y datos demo
```

## 4. Roles del sistema

| Rol              | Alcance                                                        |
|-------------------|------------------------------------------------------------------|
| `super_admin_ec`  | Acceso total: empresas, factores de emisión, todos los dashboards |
| `consultor_ec`    | Revisa, valida u observa registros; genera reportes             |
| `admin_empresa`   | Administra sedes y usuarios de su empresa; ve todos sus datos    |
| `usuario_carga`   | Carga consumos y respaldos; edita en borrador/observado          |
| `usuario_lectura` | Solo lectura de dashboard y reportes de su empresa               |

El menú lateral y las rutas se adaptan automáticamente según el rol del
usuario autenticado (ver `src/utils/roles.js` y `src/routes/AppRoutes.jsx`).

## 5. Flujo de un registro de actividad

`borrador` → `pendiente_revision` → `validado` (calcula y guarda emisiones)
                                   ↘ `observado` → (se corrige) → `pendiente_revision`

El cálculo de emisiones (`cantidad × factor de emisión`) se dispara al
validar un registro, usando el factor **activo** correspondiente a la fuente,
país y año (`src/utils/calcularEmisiones.js` + `src/services/registroService.js`).
Estructura pensada para poder moverse a una Edge Function de Supabase más
adelante sin cambiar el modelo de datos.

## 6. Qué personalizar antes de usar con clientes reales

- **Factores de emisión demo**: reemplazar los valores de `03_seed_demo.sql`
  por factores oficiales o validados técnicamente. Todos están etiquetados
  como "Factor demo" en `fuente_bibliografica`; no son datos reales.
- **Políticas RLS**: la versión en `02_rls_policies.sql` es funcional pero
  básica. Revisar la sección "ENDURECER SEGURIDAD" al final de ese archivo
  antes de producción (falta DELETE explícito, auditoría de cambios de rol,
  políticas de Storage por carpeta de empresa, etc.).
- **Alta de usuarios**: este MVP asume que los usuarios se crean desde el
  panel de Supabase Auth y luego se vinculan manualmente en `empresa_usuarios`.
  Para producción conviene un flujo de invitación por correo.
- **Cálculo en frontend**: hoy se calcula en el navegador y se guarda en
  Supabase. Si se requiere mayor control/seguridad, migrar el cálculo a una
  Edge Function con `security definer`.
- **Exportación**: solo CSV en este MVP. La generación de PDF ejecutivo
  queda para una siguiente fase.
- **Nombre/branding**: "EC Carbon Manager" es un nombre provisional; el
  logo actual es un ícono genérico (`lucide-react`), reemplazar por el
  logo real de Estrategia Climática.

## 7. Variables de entorno

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

No incluyas claves reales en el repositorio; usa `.env` (ya está en `.gitignore`).

## 8. Restricciones respetadas en este MVP

- Sin inteligencia artificial.
- Sin factores de emisión oficiales inventados (todos marcados como demo).
- Sin afirmaciones de cumplimiento normativo específico.
- Sin dependencia de datos externos.
- Sin app móvil, sin pagos, sin OCR, sin automatización de facturas.
