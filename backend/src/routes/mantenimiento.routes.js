import { Router } from 'express';
import * as mantenimientoController from '../controllers/mantenimiento.controller.js';
import { verifyToken, isAdmin } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  crearTareaSchema,
  actualizarTareaSchema,
  actualizarEstadoTareaSchema
} from '../validations/mantenimiento.validation.js';

const router = Router();

router.use(verifyToken);

router.get('/tareas', mantenimientoController.obtenerTareas);

// Emisión de alertas de mantenimiento (Educadoras para su casa, Admin para cualquiera)
router.post('/tareas', validate(crearTareaSchema), mantenimientoController.crearTarea);

router.patch('/tareas/:id/estado', validate(actualizarEstadoTareaSchema), mantenimientoController.actualizarEstadoTarea);

router.put('/tareas/:id', validate(actualizarTareaSchema), mantenimientoController.actualizarTarea);
router.delete('/tareas/:id', mantenimientoController.eliminarTarea);

export default router;
