export function validateLogin(credenciales) {
  const errores = {};

  if (!credenciales.usuario?.trim()) {
    errores.usuario = "El usuario es obligatorio";
  } else if (credenciales.usuario.trim().length < 4) {
    errores.usuario = "Mínimo 4 caracteres";
  }

  if (!credenciales.password) {
    errores.password = "La contraseña es obligatoria";
  } else if (credenciales.password.length < 3) {
    errores.password = "Mínimo 3 caracteres";
  }

  return errores;
}

export function validatePhone(phone) {
  return /^[679]\d{8}$/.test((phone || "").replace(/\s/g, ""));
}
