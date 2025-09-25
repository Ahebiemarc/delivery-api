import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as OrderService from '../services/order.service';

export const createOrder = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const order = await OrderService.createOrder(req.user!.id, req.body);
        res.status(201).json(order);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getMyOrders = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const orders = await OrderService.getOrdersForUser(req.user!.id, req.user!.role);
        res.status(200).json(orders);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const getOrderById = async (req: AuthenticatedRequest, res: Response) => {
     try {
        const order = await OrderService.getOrderById(req.params.id, req.user!.id);
        if (!order) {
            return res.status(404).json({ message: "Commande non trouvée."});
        }
        res.status(200).json(order);
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const acceptOrder = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const order = await OrderService.acceptOrder(req.params.id, req.user!.id);
        res.status(200).json(order);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};

export const updateOrderStatus = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { status } = req.body;
        const order = await OrderService.updateOrderStatus(req.params.id, req.user!.id, status);
        res.status(200).json(order);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};
