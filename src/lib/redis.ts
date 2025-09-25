import { createClient } from 'redis';

// Créer une instance du client Redis
export const redisClient = createClient({
    // L'URL est automatiquement trouvée si Redis tourne sur localhost:6379 via Docker
    // url: 'redis://localhost:6379' 
});

redisClient.on('error', (err) => console.log('Erreur Client Redis', err));

// Fonction pour connecter le client au démarrage de l'app
export const connectRedis = async () => {
    try {
        await redisClient.connect();
        console.log('✅ Connexion à Redis réussie.');
    } catch (error) {
        console.error('❌ Impossible de se connecter à Redis:', error);
        process.exit(1);
    }
};

/*// Fonction pour ajouter ou mettre à jour la position d'un livreur disponible
// On utilise un `GEOSET` pour stocker les coordonnées
export const updateDriverLocationInRedis = async (driverId: string, longitude: number, latitude: number) => {
    await redisClient.geoAdd('available_drivers', {
        longitude,
        latitude,
        member: driverId,
    });
};

// Fonction pour supprimer un livreur de la liste des disponibles
export const removeDriverFromRedis = async (driverId: string) => {
    await redisClient.zRem('available_drivers', driverId);
};

// Fonction pour trouver les livreurs proches d'un point donné
export const findNearbyDriversInRedis = async (longitude: number, latitude: number, radiusInKm: number) => {
    const drivers = await redisClient.geoRadius('available_drivers',
        { longitude, latitude },
        radiusInKm,
        'km'
    );
    return drivers; // Retourne un tableau de driverId
};*/
