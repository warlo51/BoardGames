import { io } from 'socket.io-client';

// Toutes les pages doivent parler au même serveur : Vercel ne garde pas les parties en mémoire.
// Ce serveur n'autorise pas les requêtes d'un autre site, sauf en WebSocket.
export const connecter = () => io('https://board-games.fly.dev', { transports: ['websocket'] });
