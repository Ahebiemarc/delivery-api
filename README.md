# 📦 Scan2Pay API

Cette API permet de gérer les fonctionnalités d'une application de livraison de colis. Elle est construite avec **Nodejs**, **Express**, et utilise **PostgreSQL** comme base de données (via Docker.)

---

## 🚀 Fonctionnalités

- API REST en Nodejs
- Base de données PostgreSQL
- Migrations avec prisma
- Docker Compose pour l’environnement de développement

---

## ⚙️ Prérequis

- [Nodejs 22.14+](https://nodejs.org/fr)
- [Docker](https://www.docker.com/)
- [Git](https://git-scm.com/)
- (Optionnel) [pgAdmin](https://www.pgadmin.org/) ou [TablePlus](https://tableplus.com/) pour visualiser la base de données

---

## 🐳 Lancer la base de données avec Docker

1. Cloner le projet :

```bash
git clone https://github.com/Ahebiemarc/delivery-api.git
cd delivery-api


2 - Lancer la base de données et pgAdmin :

docker-compose up -d


pgAdmin est disponible sur http://localhost:5050


Installer les dépendances

npm install



Appliquer les migrations prisma
Si c’est la première fois qu’on utilise le projet :

npx prisma migrate dev --name <nom_migration>


Lancer l'API

npm run dev









