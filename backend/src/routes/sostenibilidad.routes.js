import { Router } from 'express';
import * as sostenibilidadController from '../controllers/sostenibilidad.controller.js';
import { verifyToken, isAdmin } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  crearGastoSchema,
  actualizarGastoSchema,
  actualizarEstadoGastoSchema
} from '../validations/sostenibilidad.validation.js';
import { uploadBoleta } from '../middlewares/upload.middleware.js';

const router = Router();

router.use(verifyToken);

router.get('/gastos', sostenibilidadController.obtenerGastos);

router.post('/upload', uploadBoleta.single('boleta'), sostenibilidadController.subirComprobante);

router.patch('/gastos/:id/estado', isAdmin, validate(actualizarEstadoGastoSchema), sostenibilidadController.actualizarEstadoGasto);

router.put('/gastos/:id', validate(actualizarGastoSchema), sostenibilidadController.actualizarGasto);
router.delete('/gastos/:id', sostenibilidadController.eliminarGasto);

router.post('/gastos', validate(crearGastoSchema), sostenibilidadController.registrarGasto);

export default router;
