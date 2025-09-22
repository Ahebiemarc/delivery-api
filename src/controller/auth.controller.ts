import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import * as AuthService from '../services/auth.service';

export const register = async (req: Request, res: Response) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const { user, token } = await AuthService.registerUser(req.body);
        res.status(201).json({ message: "Utilisateur créé avec succès", user, token });
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const login = async (req: Request, res: Response) => {
    try {
        const { user, token } = await AuthService.loginUser(req.body);
        res.status(200).json({ message: "Connexion réussie", user, token });
    } catch (error: any) {
        res.status(401).json({ message: error.message });
    }
};
