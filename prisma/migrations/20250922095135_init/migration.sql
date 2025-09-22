-- CreateEnum
CREATE TYPE "public"."UserRole" AS ENUM ('EXPEDITEUR', 'LIVREUR', 'ADMINISTRATEUR');

-- CreateEnum
CREATE TYPE "public"."OrderStatus" AS ENUM ('EN_ATTENTE', 'ACCEPTEE', 'EN_COURS_DE_COLLECTE', 'EN_COURS_DE_LIVRAISON', 'LIVREE', 'ANNULEE');

-- CreateEnum
CREATE TYPE "public"."LivreurStatus" AS ENUM ('DISPONIBLE', 'EN_COURSE', 'HORS_LIGNE');

-- CreateEnum
CREATE TYPE "public"."PaymentStatus" AS ENUM ('EN_ATTENTE', 'REUSSI', 'ECHOUE');

-- CreateEnum
CREATE TYPE "public"."PaymentMethod" AS ENUM ('CARTE_BANCAIRE', 'MOBILE_MONEY', 'CASH');

-- CreateTable
CREATE TABLE "public"."users" (
    "id" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "motDePasseHash" TEXT NOT NULL,
    "telephone" TEXT NOT NULL,
    "role" "public"."UserRole" NOT NULL,
    "dateCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."expediteurs" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "adressesEnregistrees" JSONB[],

    CONSTRAINT "expediteurs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."livreurs" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "statut" "public"."LivreurStatus" NOT NULL DEFAULT 'HORS_LIGNE',
    "noteMoyenne" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "vehiculeId" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,

    CONSTRAINT "livreurs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."administrateur" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "administrateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."commandes" (
    "id" TEXT NOT NULL,
    "statut" "public"."OrderStatus" NOT NULL DEFAULT 'EN_ATTENTE',
    "detailsColis" TEXT NOT NULL,
    "poidsKg" DOUBLE PRECISION,
    "dimensions" TEXT,
    "heureCreation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "heureLivraisonEstimee" TIMESTAMP(3),
    "preuveLivraisonUrl" TEXT,
    "adresseDepartRue" TEXT NOT NULL,
    "adresseDepartVille" TEXT NOT NULL,
    "adresseDepartCodePostal" TEXT NOT NULL,
    "adresseDepartDetails" TEXT,
    "adresseDepartLat" DOUBLE PRECISION NOT NULL,
    "adresseDepartLng" DOUBLE PRECISION NOT NULL,
    "adresseArriveeRue" TEXT NOT NULL,
    "adresseArriveeVille" TEXT NOT NULL,
    "adresseArriveeCodePostal" TEXT NOT NULL,
    "adresseArriveeDetails" TEXT,
    "adresseArriveeLat" DOUBLE PRECISION NOT NULL,
    "adresseArriveeLng" DOUBLE PRECISION NOT NULL,
    "nomDestinataire" TEXT NOT NULL,
    "telephoneDestinataire" TEXT NOT NULL,
    "expediteurId" TEXT NOT NULL,
    "livreurId" TEXT,
    "paiementId" TEXT,
    "notationId" TEXT,

    CONSTRAINT "commandes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."paiements" (
    "id" TEXT NOT NULL,
    "montant" DOUBLE PRECISION NOT NULL,
    "statut" "public"."PaymentStatus" NOT NULL DEFAULT 'EN_ATTENTE',
    "methode" "public"."PaymentMethod" NOT NULL,
    "idTransaction" TEXT,
    "datePaiement" TIMESTAMP(3),
    "commandeId" TEXT NOT NULL,

    CONSTRAINT "paiements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."notations" (
    "id" TEXT NOT NULL,
    "note" INTEGER NOT NULL,
    "commentaire" TEXT,
    "dateNotation" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expediteurId" TEXT NOT NULL,
    "livreurId" TEXT NOT NULL,
    "commandeId" TEXT NOT NULL,

    CONSTRAINT "notations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."vehicules" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "immatriculation" TEXT NOT NULL,
    "marque" TEXT NOT NULL,

    CONSTRAINT "vehicules_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "public"."users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_telephone_key" ON "public"."users"("telephone");

-- CreateIndex
CREATE UNIQUE INDEX "expediteurs_userId_key" ON "public"."expediteurs"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "livreurs_userId_key" ON "public"."livreurs"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "administrateur_userId_key" ON "public"."administrateur"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "paiements_commandeId_key" ON "public"."paiements"("commandeId");

-- CreateIndex
CREATE UNIQUE INDEX "notations_commandeId_key" ON "public"."notations"("commandeId");

-- CreateIndex
CREATE UNIQUE INDEX "vehicules_immatriculation_key" ON "public"."vehicules"("immatriculation");

-- AddForeignKey
ALTER TABLE "public"."expediteurs" ADD CONSTRAINT "expediteurs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."livreurs" ADD CONSTRAINT "livreurs_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."livreurs" ADD CONSTRAINT "livreurs_vehiculeId_fkey" FOREIGN KEY ("vehiculeId") REFERENCES "public"."vehicules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."administrateur" ADD CONSTRAINT "administrateur_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."commandes" ADD CONSTRAINT "commandes_expediteurId_fkey" FOREIGN KEY ("expediteurId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."commandes" ADD CONSTRAINT "commandes_livreurId_fkey" FOREIGN KEY ("livreurId") REFERENCES "public"."users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."paiements" ADD CONSTRAINT "paiements_commandeId_fkey" FOREIGN KEY ("commandeId") REFERENCES "public"."commandes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notations" ADD CONSTRAINT "notations_expediteurId_fkey" FOREIGN KEY ("expediteurId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notations" ADD CONSTRAINT "notations_livreurId_fkey" FOREIGN KEY ("livreurId") REFERENCES "public"."livreurs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notations" ADD CONSTRAINT "notations_commandeId_fkey" FOREIGN KEY ("commandeId") REFERENCES "public"."commandes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
