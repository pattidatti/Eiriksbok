#!/usr/bin/env node
// Lager bildene av dem som jobber i byen i Tåkelandet (vinduene til markedet, banken og de andre).
// Figurene er de samme som i spillet, tegnet av src/features/taakelandet/scene/portretter.ts.
//
// Krever en Vite-dev-server. Bruk:
//   node scripts/taake-folk.mjs                        # alle
//   node scripts/taake-folk.mjs marked kokk --port 5173 # bare noen
//
// Ut: public/images/taakelandet/folk/<rolle>.webp

import fs from 'node:fs';
import { chromium } from 'playwright';

const args = process.argv.slice(2),
    p = args.indexOf('--port'),
    port = p >= 0 ? args.splice(p, 2)[1] : '5173',
    MAPPE = 'public/images/taakelandet/folk';
const nettleser = await chromium.launch({
        executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,
        args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    }),
    side = await nettleser.newPage();
side.setDefaultTimeout(0);
await side.goto(`http://localhost:${port}/favicon-32.png`);
fs.mkdirSync(MAPPE, { recursive: true });
const alle = await side.evaluate(async () =>
    Object.keys((await import('/src/features/taakelandet/scene/roller.ts')).ROLLER)
);
for (const navn of args.length ? args : alle) {
    const bilde = await side.evaluate(async (n) => {
        const m = await import('/src/features/taakelandet/scene/portretter.ts');
        return m.tegnPortretter(48, [n])[n];
    }, navn);
    const fil = Buffer.from(bilde.split(',')[1], 'base64');
    fs.writeFileSync(`${MAPPE}/${navn}.webp`, fil);
    console.log(navn, Math.round(fil.length / 1024), 'kB');
}
await nettleser.close();
