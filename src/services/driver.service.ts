import prisma  from '../lib/prisma';
import { LivreurStatus } from '@prisma/client';
import { io } from '../socket/socketIO';
import { updateDriverInRedis } from './redisDriver.service';

/*export const updateDriverLocation = async (userId: string, latitude: number, longitude: number) => {
    // Étape 1: Mettre à jour la BDD avec PostGIS
    await prisma.$executeRaw`
        UPDATE "livreurs"
        SET 
            latitude = ${latitude},
            longitude = ${longitude},
            location = ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography
        WHERE "userId" = ${userId}
    `;

    // Étape 2: Émettre la nouvelle position à la room de la commande en cours
    const activeOrder = await prisma.commande.findFirst({
        where: {
            livreurId: userId,
            statut: { in: ['EN_COURS_DE_COLLECTE', 'EN_COURS_DE_LIVRAISON'] }
        }
    });

    if (activeOrder) {
        io.to(activeOrder.id).emit('livreur_location_updated', {
            livreurId: userId,
            latitude,
            longitude
        });
    }
};*/

export const updateDriverLocation = async (
  userId: string,
  latitude: number,
  longitude: number
) => {
  // Étape 1 : mise à jour en BDD
  await prisma.$executeRawUnsafe(`
    UPDATE "livreurs"
    SET position = ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography
    WHERE "userId" = '${userId}'
  `);

  // Étape 2 : mise à jour Redis


  await updateDriverInRedis(userId, longitude, latitude);


  // Étape 3 : notifier commande active
  const activeOrder = await prisma.commande.findFirst({
    where: {
      livreurId: userId,
      statut: { in: ["EN_COURS_DE_COLLECTE", "EN_COURS_DE_LIVRAISON"] },
    },
  });

  if (activeOrder) {
    io.to(`order_${activeOrder.id}`).emit("livreur_location_updated", {
      livreurId: userId,
      latitude,
      longitude,
    });
  }
};


export const updateDriverStatus = async (userId: string, status: LivreurStatus) => {
    const driver = await prisma.livreur.update({
        where: { userId },
        data: { statut: status }
    });

    // Redis n'est plus utilisé pour la géolocalisation, mais peut servir pour des flags de disponibilité rapide si besoin.
    // Pour l'instant, on se base sur le statut dans la BDD.
    if (status !== 'DISPONIBLE') {
        // On pourrait vouloir le retirer d'un set Redis qui liste les IDs des livreurs connectés, par exemple.
    }

    return driver;
};
