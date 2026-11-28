import { Router } from 'express';
import {
  login,
  me,
  cambiarPassword,
  obtenerUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
} from '../controllers/auth.controller.js';
import { verifyToken, isAdmin } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  loginSchema,
  cambiarPasswordSchema,
  crearUsuarioSchema,
  actualizarUsuarioSchema
} from '../validations/auth.validation.js';

const router = Router();

router.post('/login', validate(loginSchema), login);
router.get('/me', verifyToken, me);
router.put('/password', verifyToken, validate(cambiarPasswordSchema), cambiarPassword);

// Gestión de Usuarios (CRUD administradores)
router.get('/usuarios', verifyToken, isAdmin, obtenerUsuarios);
router.post('/usuarios', verifyToken, isAdmin, validate(crearUsuarioSchema), crearUsuario);
router.put('/usuarios/:id', verifyToken, isAdmin, validate(actualizarUsuarioSchema), actualizarUsuario);
router.delete('/usuarios/:id', verifyToken, isAdmin, eliminarUsuario);

export default router;
