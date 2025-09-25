import prisma  from '../lib/prisma';
import { UserRole, OrderStatus } from '@prisma/client';
import { io } from '../socket/socketIO';

// Fonction pour trouver les livreurs proches en utilisant PostGIS
async function findNearbyDrivers(lng: number, lat: number, radiusInMeters: number) {
  const drivers: { userId: string }[] = await prisma.$queryRaw`
    SELECT "L"."userId"
    FROM "livreurs" AS "L"
    WHERE "L"."statut" = 'DISPONIBLE'
    AND ST_DWithin("L"."location", ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography, ${radiusInMeters})
  `;
  return drivers.map(d => d.userId);
}

export async function findAllLivreursNearby(lat: number, lng: number, radiusKm: number = 5) {
  const radiusMeters = radiusKm * 1000;

  const livreurs = await prisma.$queryRawUnsafe<any[]>(`
    SELECT l.*, u.nom, u.telephone, l."statut"
    FROM "livreurs" l
    JOIN "users" u ON u.id = l."userId"
    WHERE ST_DWithin(
      l."position",
      ST_SetSRID(ST_MakePoint(${lng}, ${lat}), 4326)::geography,
      ${radiusMeters}
    )
  `);

  return livreurs;
}




/*export const createOrder = async (expediteurId: string, data: any) => {
    const order = await prisma.commande.create({
        data: {
            expediteurId,
            ...data
        }
    });

    // Notifier les admins de la nouvelle commande
    io.to('admin_room').emit('new_order_created', order);

    // Notifier les livreurs à proximité via PostGIS
    const radiusInMeters = 5000; // 5km
    const nearbyDriverIds = await findNearbyDrivers(
        data.adresseDepartLng,
        data.adresseDepartLat,
        radiusInMeters
    );

    if (nearbyDriverIds.length > 0) {
        nearbyDriverIds.forEach(driverId => {
            io.to(driverId).emit('new_order_available', order);
        });
    }

    return order;
};*/


export const createOrder = async (expediteurId: string, data: any) => {
  // Créer la commande sans PostGIS
  const order = await prisma.commande.create({
    data: {
      expediteurId,
      detailsColis: data.detailsColis,
      poidsKg: data.poidsKg,
      dimensions: data.dimensions,
      adresseDepartRue: data.adresseDepartRue,
      adresseDepartVille: data.adresseDepartVille,
      adresseDepartCodePostal: data.adresseDepartCodePostal,
      adresseDepartDetails: data.adresseDepartDetails,
      adresseArriveeRue: data.adresseArriveeRue,
      adresseArriveeVille: data.adresseArriveeVille,
      adresseArriveeCodePostal: data.adresseArriveeCodePostal,
      adresseArriveeDetails: data.adresseArriveeDetails,
      nomDestinataire: data.nomDestinataire,
      telephoneDestinataire: data.telephoneDestinataire,
    },
  });

  // Mise à jour des champs PostGIS (geometry)
  await prisma.$executeRawUnsafe(`
    UPDATE "commandes"
    SET "adresseDepart" = ST_SetSRID(ST_MakePoint(${data.adresseDepartLng}, ${data.adresseDepartLat}), 4326),
        "adresseArrivee" = ST_SetSRID(ST_MakePoint(${data.adresseArriveeLng}, ${data.adresseArriveeLat}), 4326)
    WHERE "id" = '${order.id}'
  `);

  // Notifier les admins
  io.to("admin_room").emit("new_order_created", order);

  // Notifier les livreurs proches
  const nearbyDriverIds = await findNearbyDrivers(
    data.adresseDepartLat,
    data.adresseDepartLng,
    5000 // 5 km
  );

  nearbyDriverIds.forEach(driverId => {
    io.to(driverId).emit("new_order_available", order);
  });

  return order;
};



// ... (Les autres fonctions du service restent similaires, mais je les remets pour la complétude)
export const getOrdersForUser = async (userId: string, role: string) => {
    if (role === UserRole.EXPEDITEUR) {
        return prisma.commande.findMany({ where: { expediteurId: userId }, orderBy: { heureCreation: 'desc' } });
    } else if (role === UserRole.LIVREUR) {
        return prisma.commande.findMany({ where: { livreurId: userId }, orderBy: { heureCreation: 'desc' } });
    }
    return [];
};
export const getOrderById = async (orderId: string, userId: string) => {
    return prisma.commande.findFirst({ where: { id: orderId, OR: [{ expediteurId: userId }, { livreurId: userId }] } });
};
export const acceptOrder = async (orderId: string, livreurUserId: string) => {
    const order = await prisma.commande.findUnique({ where: { id: orderId } });
    if (!order || order.statut !== OrderStatus.EN_ATTENTE) throw new Error("Commande non disponible.");
    
    const updatedOrder = await prisma.commande.update({
        where: { id: orderId }, data: { livreurId: livreurUserId, statut: OrderStatus.ACCEPTEE }
    });
    
    await prisma.livreur.update({ where: { userId: livreurUserId }, data: { statut: 'EN_COURSE' } });
    
    io.to(order.expediteurId).emit('order_accepted', updatedOrder);
    io.to('admin_room').emit('order_status_updated', updatedOrder);
    return updatedOrder;
};
export const updateOrderStatus = async (orderId: string, livreurUserId: string, status: OrderStatus) => {
    const order = await prisma.commande.findFirst({ where: { id: orderId, livreurId: livreurUserId }});
    if (!order) throw new Error("Commande non trouvée ou non autorisée.");
    
    const updatedOrder = await prisma.commande.update({
        where: { id: orderId }, data: { statut: status, ...(status === OrderStatus.LIVREE && { heureLivraisonReelle: new Date() }) }
    });

    io.to(order.expediteurId).emit('order_status_updated', { orderId, status });
    io.to('admin_room').emit('order_status_updated', updatedOrder);
    
    if (status === OrderStatus.LIVREE) {
        await prisma.livreur.update({ where: { userId: livreurUserId }, data: { statut: 'DISPONIBLE' } });
    }
    return updatedOrder;
};
// Nouvelle fonction pour la notation
export const rateOrder = async (orderId: string, expediteurId: string, data: { note: number; commentaire?: string }) => {
    const order = await prisma.commande.findFirst({
        where: { id: orderId, expediteurId, statut: OrderStatus.LIVREE }
    });
    if (!order || !order.livreurId) throw new Error("Impossible de noter cette commande.");

    const livreur = await prisma.livreur.findUnique({ where: { userId: order.livreurId }});
    if (!livreur) throw new Error("Livreur non trouvé.");
    
    return prisma.notation.create({
        data: {
            note: data.note,
            commentaire: data.commentaire,
            expediteurId,
            livreurId: livreur.id,
            commandeId: orderId,
        }
    });
    // TODO: Mettre à jour la note moyenne du livreur
};

