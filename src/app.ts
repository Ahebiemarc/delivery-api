import express from 'express';
import cors from 'cors'















const app = express();


const allowedOrigins = [
  'http://localhost:5174',          // Vite (web)
  'http://10.0.2.2:5001',
   '192.168.1.126:8081',
   'http://localhost:8081'
];

// Middleware CORS dynamique
app.use(cors({
  origin: (origin:any, callback:any) => {
    if (!origin) return callback(null, true); // Autorise les requêtes sans origin (ex. Postman)
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      return callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));

app.use(express.json());






export default app;







