import Joi from 'joi';

export const rutCustomValidator = (value, helpers) => {
  if (!value) return helpers.error('any.required');
  const cleanRut = value.replace(/[^0-9kK]/g, '').toUpperCase();

  if (cleanRut.length < 2) {
    return helpers.message('El RUT ingresado no es válido');
  }

  const body = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1);

  if (!/^[0-9]+$/.test(body)) {
    return helpers.message('El RUT ingresado no es válido');
  }

  let sum = 0;
  let multiplier = 2;

  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body.charAt(i), 10) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const expectedDvNumber = 11 - (sum % 11);
  let expectedDvStr = expectedDvNumber.toString();
  if (expectedDvNumber === 11) expectedDvStr = '0';
  if (expectedDvNumber === 10) expectedDvStr = 'K';

  if (expectedDvStr !== dv) {
    return helpers.message('El dígito verificador del RUT es incorrecto');
  }

  return cleanRut;
};

// Middleware tradicional para compatibilidad
export const validateRut = (req, res, next) => {
  const { rut } = req.body;

  if (!rut && (req.method === 'PUT' || req.method === 'PATCH')) {
    return next();
  }

  if (!rut) {
    return res.status(400).json({ message: 'El RUT es obligatorio' });
  }

  const cleanRut = rut.replace(/[^0-9kK]/g, '').toUpperCase();

  if (cleanRut.length < 2) {
    return res.status(400).json({ message: 'El RUT ingresado no es válido' });
  }

  const body = cleanRut.slice(0, -1);
  const dv = cleanRut.slice(-1);

  if (!/^[0-9]+$/.test(body)) {
    return res.status(400).json({ message: 'El RUT ingresado no es válido' });
  }

  let sum = 0;
  let multiplier = 2;

  for (let i = body.length - 1; i >= 0; i--) {
    sum += parseInt(body.charAt(i), 10) * multiplier;
    multiplier = multiplier === 7 ? 2 : multiplier + 1;
  }

  const expectedDvNumber = 11 - (sum % 11);
  let expectedDvStr = expectedDvNumber.toString();
  if (expectedDvNumber === 11) expectedDvStr = '0';
  if (expectedDvNumber === 10) expectedDvStr = 'K';

  if (expectedDvStr !== dv) {
    return res.status(400).json({ message: 'El dígito verificador del RUT es incorrecto' });
  }

  next();
};

export const ingresarMenorSchema = Joi.object({
  nombre: Joi.string().trim().required().messages({
    'string.empty': 'Nombre, RUT, Edad y Folio Legal son requeridos',
    'any.required': 'Nombre, RUT, Edad y Folio Legal son requeridos'
  }),
  edad: Joi.number().integer().min(0).max(17).required().messages({
    'number.base': 'Nombre, RUT, Edad y Folio Legal son requeridos',
    'number.max': 'El ingresado debe ser menor de edad (menor a 18 años)',
    'any.required': 'Nombre, RUT, Edad y Folio Legal son requeridos'
  }),
  folioLegal: Joi.string().trim().required().messages({
    'string.empty': 'Nombre, RUT, Edad y Folio Legal son requeridos',
    'any.required': 'Nombre, RUT, Edad y Folio Legal son requeridos'
  }),
  rut: Joi.string().trim().required().custom(rutCustomValidator).messages({
    'string.empty': 'Nombre, RUT, Edad y Folio Legal son requeridos',
    'any.required': 'Nombre, RUT, Edad y Folio Legal son requeridos'
  }),
  fechaIngreso: Joi.string().allow('', null).optional()
});

export const actualizarMenorSchema = Joi.object({
  nombre: Joi.string().trim().optional(),
  edad: Joi.number().integer().min(0).max(17).optional().messages({
    'number.max': 'El ingresado debe ser menor de edad (menor a 18 años)'
  }),
  folioLegal: Joi.string().trim().optional(),
  rut: Joi.string().trim().custom(rutCustomValidator).optional(),
  estado: Joi.string().trim().optional()
});

export const asignarCasaSchema = Joi.object({
  casaId: Joi.number().integer().positive().required().messages({
    'number.base': 'La casa es requerida y debe ser un número válido',
    'any.required': 'La casa es requerida'
  }),
  fechaIngresoCasa: Joi.string().allow('', null).optional()
});

export const egresoMenorSchema = Joi.object({
  motivoEgreso: Joi.string().trim().required().messages({
    'string.empty': 'El motivo de egreso es obligatorio (ej: Revinculación familiar, Mayoría de edad, Derivación)',
    'any.required': 'El motivo de egreso es obligatorio (ej: Revinculación familiar, Mayoría de edad, Derivación)'
  }),
  fechaEgreso: Joi.string().allow('', null).optional()
});

export const crearTurnoSchema = Joi.object({
  educadoraId: Joi.number().integer().positive().required().messages({
    'number.base': 'Educadora y Casa son obligatorias',
    'any.required': 'Educadora y Casa son obligatorias'
  }),
  casaId: Joi.number().integer().positive().required().messages({
    'number.base': 'Educadora y Casa son obligatorias',
    'any.required': 'Educadora y Casa son obligatorias'
  }),
  fecha: Joi.string().allow('', null).optional(),
  horario: Joi.string().valid('DIURNO', 'NOCTURNO', 'COMPLETO').default('DIURNO'),
  tipo: Joi.string().valid('TITULAR', 'VOLANTE', 'REEMPLAZO').default('TITULAR'),
  observaciones: Joi.string().allow('', null).optional()
});

export const actualizarEstadoTurnoSchema = Joi.object({
  estado: Joi.string().required().messages({
    'string.empty': 'El estado es requerido',
    'any.required': 'El estado es requerido'
  })
});
