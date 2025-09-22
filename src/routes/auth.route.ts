import { Router } from 'express';
import { login, register } from '../controller/auth.controller';
import { validateRegister } from '../validator/auth.validator';

const router = Router();

router.post('/register', validateRegister, register);
router.post('/login', login);

export default router;
