import { connectRedis } from './lib/redis';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app'; // Import de l'application Express
import { configureSocket } from './socket/socketIO';
import prisma from './lib/prisma';
import { cleanupInactiveDrivers } from './workers/driverCleanup';

const PORT = process.env.PORT || 3000;


const httpServer = http.createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: "*", // En production, spécifiez l'URL de votre client
    methods: ["GET", "POST"]
  }
});

// Configuration des événements Socket.IO
configureSocket(io);

const startServer = async () => {
  try {
    // S'assurer que la base de données est accessible
    await prisma.$connect();
    console.log('✅ Connexion à la base de données réussie.');
    await connectRedis();

    httpServer.listen(PORT, () => {
      console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
      console.log('🔌 Socket.IO est à l\'écoute.');
    });
    
  } catch (error) {
    console.error('❌ Erreur lors du démarrage du serveur:', error);
    process.exit(1);
  }
};

setInterval(() => {
  cleanupInactiveDrivers().catch(err => console.error("Cleanup error:", err));
}, 60_000); 

startServer();
