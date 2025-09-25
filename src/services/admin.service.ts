import prisma from '../lib/prisma';
import { OrderStatus, UserRole } from '@prisma/client';

export const getDashboardStats = async () => {
    const totalUsers = await prisma.user.count();
    const totalDrivers = await prisma.user.count({ where: { role: UserRole.LIVREUR } });
    const totalOrders = await prisma.commande.count();
    const completedOrders = await prisma.commande.count({ where: { statut: OrderStatus.LIVREE }});

    // Agrégation pour le revenu total (simplifié)
    const totalRevenue = await prisma.paiement.aggregate({
        _sum: {
            montant: true,
        },
        where: {
            statut: 'REUSSI'
        }
    });

    return {
        totalUsers,
        totalDrivers,
        totalOrders,
        completedOrders,
        totalRevenue: totalRevenue._sum.montant || 0,
    };
};

export const getAllUsers = async () => {
    return prisma.user.findMany({
        select: {
            id: true,
            nom: true,
            email: true,
            role: true,
            telephone: true,
            //estActif: true,
            dateCreation: true
        }
    });
};

export const getOrderById = async (orderId: string) => {
    return prisma.commande.findUnique({
        where: { id: orderId },
        include: {
            expediteur: true,
            livreur: true,
            paiement: true,
            notation: true,
        }
    });
};
