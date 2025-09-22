import { Server, Socket } from 'socket.io';

// Ici, vous mettrez la logique temps-réel
export const configureSocket = (io: Server) => {
  
  io.on('connection', (socket: Socket) => {
    console.log(`✨ Nouvel utilisateur connecté: ${socket.id}`);

    // Événement pour un livreur qui met à jour sa position
    socket.on('update_location', (data: { livreurId: string; latitude: number; longitude: number }) => {
      console.log(`📍 Position du livreur ${data.livreurId} mise à jour:`, data);
      
      // Ici, vous devriez :
      // 1. Sauvegarder la position dans la base de données (via un service)
      // 2. Diffuser la nouvelle position aux clients concernés (ceux qui suivent une commande de ce livreur)
      // Pour cela, vous pouvez utiliser des "rooms" Socket.IO.
      // Par exemple, un client qui suit la commande 'commande-123' rejoindrait la room 'commande-123'.
      // Le serveur émettrait alors un événement vers cette room.
      socket.broadcast.emit('livreur_location_updated', data); // Diffusion simple pour l'exemple
    });

    // Événement pour un client qui commence à suivre une commande
    socket.on('start_tracking_order', (data: { commandeId: string }) => {
        socket.join(data.commandeId);
        console.log(`👁️ Le client ${socket.id} suit la commande ${data.commandeId}`);
    });


    socket.on('disconnect', () => {
      console.log(`🔥 Utilisateur déconnecté: ${socket.id}`);
    });
  });
};
