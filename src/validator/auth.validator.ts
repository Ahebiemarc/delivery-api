import { UserRole } from '@prisma/client';
import { body } from 'express-validator';

export const validateRegister = [
    body('email').isEmail().withMessage('Doit être un email valide.'),
    body('motDePasse').isLength({ min: 6 }).withMessage('Le mot de passe doit contenir au moins 6 caractères.'),
    body('nom').notEmpty().withMessage('Le nom est requis.'),
    body('telephone').notEmpty().withMessage('Le téléphone est requis.'),
    body('role').isIn([UserRole.EXPEDITEUR, UserRole.LIVREUR, UserRole.ADMINISTRATEUR]).withMessage('Le rôle est inconnu.'),
];
