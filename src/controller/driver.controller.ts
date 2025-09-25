import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import * as DriverService from '../services/driver.service';

export const updateLocation = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { latitude, longitude } = req.body;
        await DriverService.updateDriverLocation(req.user!.id, latitude, longitude);
        res.status(200).json({ message: "Position mise à jour."});
    } catch (error: any) {
        res.status(500).json({ message: error.message });
    }
};

export const updateStatus = async (req: AuthenticatedRequest, res: Response) => {
    try {
        const { status } = req.body;
        const driver = await DriverService.updateDriverStatus(req.user!.id, status);
        res.status(200).json(driver);
    } catch (error: any) {
        res.status(400).json({ message: error.message });
    }
};
