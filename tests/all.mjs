// Runs the story in independent parts, side by side.
import { spawn } from 'node:child_process';
const parts = [['phone', '', 0, 5], ['phone', '', 5, 9], ['phone', '', 9, 16], ['phone', '', 16, 99], ['laptop', '', 0, 9], ['laptop', '', 9, 16], ['laptop', '', 16, 99], ['phone', 'flat', 16, 99]].filter(p => !process.argv[2] || p.join('-').includes(process.argv[2])); let port = +process.env.PORT0 || 4180, bad = 0;
await Promise.all(parts.map(([d, f, a, z]) => new Promise(ok => { const c = spawn('node', ['tests/run.mjs', d, f], { env: { ...process.env, PORT: port++, FROM: a, UNTIL: z, SHOTS: `${process.env.SHOTS || 'tests/shots'}/${d}${f}-${a}` }, stdio: 'inherit' }); c.on('exit', x => { bad ||= x; ok(); }); })));
process.exit(bad ? 1 : 0);
