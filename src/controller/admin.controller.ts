import { Request, Response } from 'express';
import * as AdminService from '../services/admin.service';

export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        const stats = await AdminService.getDashboardStats();
        res.status(200).json(stats);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getAllUsers = async (req: Request, res: Response) => {
    try {
        const users = await AdminService.getAllUsers();
        res.status(200).json(users);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getOrderByIdForAdmin = async (req: Request, res: Response) => {
    try {
        const order = await AdminService.getOrderById(req.params.id);
        if (!order) {
            return res.status(404).json({ message: "Commande non trouvée."});
        }
        res.status(200).json(order);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};
