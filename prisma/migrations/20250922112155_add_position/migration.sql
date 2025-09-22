/*
  Warnings:

  - You are about to drop the column `adresseArriveeLat` on the `commandes` table. All the data in the column will be lost.
  - You are about to drop the column `adresseArriveeLng` on the `commandes` table. All the data in the column will be lost.
  - You are about to drop the column `adresseDepartLat` on the `commandes` table. All the data in the column will be lost.
  - You are about to drop the column `adresseDepartLng` on the `commandes` table. All the data in the column will be lost.
  - You are about to drop the column `latitude` on the `livreurs` table. All the data in the column will be lost.
  - You are about to drop the column `longitude` on the `livreurs` table. All the data in the column will be lost.
  - Added the required column `adresseArrivee` to the `commandes` table without a default value. This is not possible if the table is not empty.
  - Added the required column `adresseDepart` to the `commandes` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."commandes" DROP COLUMN "adresseArriveeLat",
DROP COLUMN "adresseArriveeLng",
DROP COLUMN "adresseDepartLat",
DROP COLUMN "adresseDepartLng",
ADD COLUMN     "adresseArrivee" geometry NOT NULL,
ADD COLUMN     "adresseDepart" geometry NOT NULL;

-- AlterTable
ALTER TABLE "public"."livreurs" DROP COLUMN "latitude",
DROP COLUMN "longitude",
ADD COLUMN     "position" geometry;
