import Joi from 'joi';

export const crearTareaSchema = Joi.object({
  casaId: Joi.number().integer().positive().optional(),
  descripcion: Joi.string().trim().required().messages({
    'string.empty': 'descripcion es requerida y no puede estar vacía',
    'any.required': 'descripcion es requerida y no puede estar vacía'
  }),
  fechaLimite: Joi.string().allow('', null).optional(),
  tipo: Joi.string().valid('CORRECTIVO', 'PREVENTIVO').default('CORRECTIVO'),
  urgencia: Joi.string().valid('ALTA', 'MEDIA', 'BAJA').default('MEDIA'),
  observaciones: Joi.string().allow('', null).optional()
});

export const actualizarTareaSchema = Joi.object({
  casaId: Joi.number().integer().positive().optional(),
  descripcion: Joi.string().trim().optional(),
  fechaLimite: Joi.string().allow('', null).optional(),
  tipo: Joi.string().valid('CORRECTIVO', 'PREVENTIVO').optional()
});

export const actualizarEstadoTareaSchema = Joi.object({
  estado: Joi.string().required().messages({
    'string.empty': 'Estado inválido',
    'any.required': 'Estado inválido'
  })
});

// Funciones de middleware para compatibilidad si se invocan directamente
export const validateTask = (req, res, next) => {
  const { error, value } = crearTareaSchema.validate(req.body, { stripUnknown: true });
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  req.body = value;
  next();
};

export const validateTaskStatus = (req, res, next) => {
  const { error, value } = actualizarEstadoTareaSchema.validate(req.body, { stripUnknown: true });
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  req.body = value;
  next();
};
