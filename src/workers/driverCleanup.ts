import { redisClient } from "../lib/redis";
import  prisma  from "../lib/prisma";

export const cleanupInactiveDrivers = async () => {
  const drivers = await redisClient.zRange("available_drivers", 0, -1);

  for (const driverId of drivers) {
    const isActive = await redisClient.get(`driver:${driverId}:lastSeen`);
    if (!isActive) {
      // Supprimer du GEOSET Redis
      await redisClient.zRem("available_drivers", driverId);

      // Mettre à jour PostGIS → livreur hors ligne
      await prisma.livreur.update({
        where: { userId: driverId as string },
        data: { statut: "HORS_LIGNE" },
      });

      console.log(`⚠️ Driver ${driverId} inactif → supprimé de Redis et marqué HORS_LIGNE`);
    }
  }
};
