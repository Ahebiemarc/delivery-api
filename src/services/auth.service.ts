import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';
import { UserRole } from '@prisma/client';

const createToken = (id: string, role: UserRole) => {
    return jwt.sign({ id, role }, process.env.JWT_SECRET as string, {
        expiresIn: '1d',
    });
};

export const registerUser = async (data: any) => {
    const { email, motDePasse, nom, telephone, role } = data;

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
        throw new Error("Un utilisateur avec cet email existe déjà.");
    }

    const motDePasseHash = await bcrypt.hash(motDePasse, 10);

    const user = await prisma.user.create({
        data: {
            nom,
            email,
            motDePasseHash,
            telephone,
            role,
        },
    });
    
    // Créer le profil spécifique (Expediteur ou Livreur)
    if (role === UserRole.EXPEDITEUR) {
        await prisma.expediteur.create({ data: { userId: user.id } });
    } else if (role === UserRole.LIVREUR) {
        await prisma.livreur.create({ data: { userId: user.id } });
    }else if (role === UserRole.ADMINISTRATEUR) {
        await prisma.administrateur.create({ data: { userId: user.id } });
    }

    const token = createToken(user.id, user.role);
    const { motDePasseHash: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
};

export const loginUser = async (data: any) => {
    const { email, motDePasse } = data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        throw new Error("Email ou mot de passe incorrect.");
    }

    const isMatch = await bcrypt.compare(motDePasse, user.motDePasseHash);
    if (!isMatch) {
        throw new Error("Email ou mot de passe incorrect.");
    }

    const token = createToken(user.id, user.role);
    const { motDePasseHash: _, ...userWithoutPassword } = user;
    return { user: userWithoutPassword, token };
};
