import Joi from 'joi';

const CATEGORIAS_VALIDAS = ['COMESTIBLES', 'ASEO_Y_LIMPIEZA'];

export const crearGastoSchema = Joi.object({
  casaId: Joi.number().positive().optional(),
  monto: Joi.number().positive().required().messages({
    'number.base': 'monto es requerido y debe ser un número mayor a 0',
    'number.positive': 'monto es requerido y debe ser un número mayor a 0',
    'any.required': 'monto es requerido y debe ser un número mayor a 0'
  }),
  descripcion: Joi.string().trim().required().messages({
    'string.empty': 'descripcion es requerida y no puede estar vacía',
    'any.required': 'descripcion es requerida y no puede estar vacía'
  }),
  urlBoleta: Joi.string().allow('', null).optional(),
  categoria: Joi.string().valid(...CATEGORIAS_VALIDAS).default('COMESTIBLES').messages({
    'any.only': `Categoría inválida. Use: ${CATEGORIAS_VALIDAS.join(' o ')}`
  }),
  establecimiento: Joi.string().allow('', null).optional()
});

export const actualizarGastoSchema = Joi.object({
  casaId: Joi.number().positive().optional(),
  monto: Joi.number().positive().optional(),
  descripcion: Joi.string().trim().optional(),
  urlBoleta: Joi.string().allow('', null).optional(),
  categoria: Joi.string().valid(...CATEGORIAS_VALIDAS).optional().messages({
    'any.only': `Categoría inválida. Use: ${CATEGORIAS_VALIDAS.join(' o ')}`
  }),
  establecimiento: Joi.string().allow('', null).optional()
});

export const actualizarEstadoGastoSchema = Joi.object({
  estado: Joi.string().valid('APROBADO', 'RECHAZADO').required().messages({
    'any.only': 'Estado inválido. Use APROBADO o RECHAZADO',
    'any.required': 'Estado inválido. Use APROBADO o RECHAZADO'
  })
});

// Middleware de compatibilidad
export const validateExpense = (req, res, next) => {
  const schema = (req.method === 'PUT' || req.method === 'PATCH') ? actualizarGastoSchema : crearGastoSchema;
  const { error, value } = schema.validate(req.body, { stripUnknown: true });
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  req.body = value;
  next();
};

export const validateExpenseStatus = (req, res, next) => {
  const { error, value } = actualizarEstadoGastoSchema.validate(req.body, { stripUnknown: true });
  if (error) {
    return res.status(400).json({ message: error.details[0].message });
  }
  req.body = value;
  next();
};
