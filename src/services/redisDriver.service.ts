import { redisClient } from "../lib/redis";
import prisma  from "../lib/prisma";

// Durée max d'inactivité avant suppression (en secondes)
const DRIVER_TTL = 60;

// Ajout / mise à jour position dans Redis
export const updateDriverInRedis = async (
  driverId: string,
  longitude: number,
  latitude: number
) => {
  // On ajoute le driver au GEOSET
  await redisClient.geoAdd("available_drivers", {
    longitude,
    latitude,
    member: driverId,
  });

  // On ajoute aussi une clé avec expiration
  await redisClient.setEx(`driver:${driverId}:lastSeen`, DRIVER_TTL, Date.now().toString());
};

// Suppression manuelle
export const removeDriverFromRedis = async (driverId: string) => {
  await redisClient.zRem("available_drivers", driverId);
  await redisClient.del(`driver:${driverId}:lastSeen`);
};

// Vérifie si un livreur est actif (vu récemment)
export const isDriverActive = async (driverId: string): Promise<boolean> => {
  const lastSeen = await redisClient.get(`driver:${driverId}:lastSeen`);
  return lastSeen !== null;
};


export const findNearbyDriversInRedis = async (
  longitude: number,
  latitude: number,
  radiusInKm: number
) => {
  const drivers = await redisClient.geoSearchWith(
    'available_drivers',
    { longitude, latitude },
    { radius: radiusInKm, unit: 'km' },
    ['WITHDIST', 'WITHCOORD']   // ✅ sous forme de tableau
  );

  return drivers;
  /*
    Exemple retour :
    [
      { member: 'driver1', distance: '1.23', coordinates: [ '2.3522', '48.8566' ] },
      { member: 'driver2', distance: '3.87', coordinates: [ '2.295', '48.8738' ] }
    ]
  */
};






