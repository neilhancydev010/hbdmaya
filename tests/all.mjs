// Runs the story in independent parts, side by side.
import { spawn } from 'node:child_process';
const parts = [['phone', '', 0, 4], ['phone', '', 4, 9], ['phone', '', 9, 99], ['laptop', '', 0, 9], ['laptop', '', 9, 99], ['phone', 'flat', 9, 99]]; let port = 4180, bad = 0;
await Promise.all(parts.map(([d, f, a, z]) => new Promise(ok => { const c = spawn('node', ['tests/run.mjs', d, f], { env: { ...process.env, PORT: port++, FROM: a, UNTIL: z, SHOTS: `${process.env.SHOTS || 'tests/shots'}/${d}${f}-${a}` }, stdio: 'inherit' }); c.on('exit', x => { bad ||= x; ok(); }); })));
process.exit(bad ? 1 : 0);
