import app from './src/app';
import dotenv from 'dotenv';

dotenv.config();


const port = process.env.PORT || 4000

app.listen(port, () => {
    console.log("Le serveur est en cours d'exécution sur le port " + port.toString());
});
