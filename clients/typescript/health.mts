import { Cryptanio, type Health } from './cryptanio.mjs';

const api = new Cryptanio();
const health: Health = await api.getHealth();
console.log(JSON.stringify(health));
