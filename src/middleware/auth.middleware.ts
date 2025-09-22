import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Étendre l'interface Request d'Express pour y inclure notre payload
export interface AuthenticatedRequest extends Request {
  user?: { id: string; role: string; };
}

export const protect = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const bearer = req.headers.authorization;

  if (!bearer || !bearer.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Accès non autorisé. Jeton manquant.' });
  }

  const token = bearer.split(' ')[1];

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as { id: string, role: string, iat: number };
    req.user = payload;
    next();
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: 'Jeton invalide ou expiré.' });
  }
};
