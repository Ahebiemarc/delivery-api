import { Server, Socket } from 'socket.io';
import  prisma  from '../lib/prisma';

export let io: Server;

export const configureSocket = (socketIo: Server) => {
  io = socketIo;

  io.on('connection', (socket: Socket) => {
    console.log(`✨ Nouvel utilisateur connecté: ${socket.id}`);
    const userId = socket.handshake.query.userId as string;

    if (userId) {
        // Chaque utilisateur authentifié rejoint une room avec son ID
        socket.join(userId);
        console.log(`User ${userId} joined their personal room.`);
    }

    // L'admin rejoint une room spéciale pour recevoir toutes les notifications globales
    socket.on('join_admin_room', () => {
      socket.join('admin_room');
      console.log(`Admin ${socket.id} a rejoint la room admin.`);
    });
    
    socket.on('start_tracking_order', (data: { commandeId: string }) => {
        socket.join(data.commandeId);
        console.log(`👁️ Client ${socket.id} suit la commande ${data.commandeId}`);
    });

    socket.on('disconnect', () => {
      console.log(`🔥 Utilisateur déconnecté: ${socket.id}`);
    });
  });
};

