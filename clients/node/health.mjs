import { Cryptanio } from './cryptanio.mjs';

console.log(JSON.stringify(await new Cryptanio().getHealth(), null, 2));
