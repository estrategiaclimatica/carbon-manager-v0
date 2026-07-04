// Definiciones y helpers de roles y permisos usados en toda la app.

export const ROLES = {
  SUPER_ADMIN_EC: 'super_admin_ec',
  CONSULTOR_EC: 'consultor_ec',
  ADMIN_EMPRESA: 'admin_empresa',
  USUARIO_CARGA: 'usuario_carga',
  USUARIO_LECTURA: 'usuario_lectura',
};

export const ROLE_LABELS = {
  [ROLES.SUPER_ADMIN_EC]: 'Administrador EC',
  [ROLES.CONSULTOR_EC]: 'Consultor EC',
  [ROLES.ADMIN_EMPRESA]: 'Administrador de empresa',
  [ROLES.USUARIO_CARGA]: 'Usuario de carga',
  [ROLES.USUARIO_LECTURA]: 'Usuario de lectura',
};

export function esStaffEc(rol) {
  return rol === ROLES.SUPER_ADMIN_EC || rol === ROLES.CONSULTOR_EC;
}

export function puedeGestionarEmpresas(rol) {
  return rol === ROLES.SUPER_ADMIN_EC;
}

export function puedeGestionarFactores(rol) {
  return rol === ROLES.SUPER_ADMIN_EC;
}

export function puedeValidarUObservar(rol) {
  return esStaffEc(rol);
}

export function puedeCrearSedes(rol) {
  return rol === ROLES.SUPER_ADMIN_EC || rol === ROLES.ADMIN_EMPRESA;
}

export function puedeCargarRegistros(rol) {
  return rol === ROLES.ADMIN_EMPRESA || rol === ROLES.USUARIO_CARGA;
}

export function puedeGestionarUsuarios(rol) {
  return rol === ROLES.SUPER_ADMIN_EC || rol === ROLES.ADMIN_EMPRESA;
}

export function soloLectura(rol) {
  return rol === ROLES.USUARIO_LECTURA;
}
