import Joi from 'joi';

export const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'El correo debe ser un email válido',
    'string.empty': 'El correo y la contraseña son obligatorios',
    'any.required': 'El correo y la contraseña son obligatorios'
  }),
  password: Joi.string().required().messages({
    'string.empty': 'El correo y la contraseña son obligatorios',
    'any.required': 'El correo y la contraseña son obligatorios'
  })
});

export const cambiarPasswordSchema = Joi.object({
  currentPassword: Joi.string().required().messages({
    'string.empty': 'Debe ingresar la contraseña actual y la nueva contraseña',
    'any.required': 'Debe ingresar la contraseña actual y la nueva contraseña'
  }),
  newPassword: Joi.string().min(6).required().messages({
    'string.min': 'La nueva contraseña debe tener al menos 6 caracteres',
    'string.empty': 'Debe ingresar la contraseña actual y la nueva contraseña',
    'any.required': 'Debe ingresar la contraseña actual y la nueva contraseña'
  })
});

export const crearUsuarioSchema = Joi.object({
  nombre: Joi.string().trim().min(2).required().messages({
    'string.empty': 'Nombre, correo y contraseña son obligatorios',
    'any.required': 'Nombre, correo y contraseña son obligatorios'
  }),
  email: Joi.string().email().required().messages({
    'string.email': 'El correo debe ser un email válido',
    'string.empty': 'Nombre, correo y contraseña son obligatorios',
    'any.required': 'Nombre, correo y contraseña son obligatorios'
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'La contraseña debe tener al menos 6 caracteres',
    'string.empty': 'Nombre, correo y contraseña son obligatorios',
    'any.required': 'Nombre, correo y contraseña son obligatorios'
  }),
  role: Joi.string().valid('ADMIN', 'EDUCADORA').default('EDUCADORA').messages({
    'any.only': 'El rol debe ser ADMIN o EDUCADORA'
  }),
  casaId: Joi.number().integer().positive().allow(null, '').optional()
});

export const actualizarUsuarioSchema = Joi.object({
  nombre: Joi.string().trim().min(2).optional(),
  email: Joi.string().email().optional().messages({
    'string.email': 'El correo debe ser un email válido'
  }),
  password: Joi.string().min(6).allow('', null).optional().messages({
    'string.min': 'La contraseña debe tener al menos 6 caracteres'
  }),
  role: Joi.string().valid('ADMIN', 'EDUCADORA').optional().messages({
    'any.only': 'El rol debe ser ADMIN o EDUCADORA'
  }),
  casaId: Joi.number().integer().positive().allow(null, '').optional()
});
