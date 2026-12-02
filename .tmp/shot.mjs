import pty from 'node-pty';
import xterm from '@xterm/headless';
const [cols, rows, keys] = [Number(process.argv[2] || 180), Number(process.argv[3] || 45), process.argv[4] || ''];
const term = new xterm.Terminal({cols, rows, allowProposedApi: true});
const p = pty.spawn(process.execPath, ['bin/roost.js'], {cols, rows, cwd: process.cwd(), env: {...process.env, ROOST_HOME: process.env.RH, FORCE_COLOR: '1'}});
p.onData(d => term.write(d));
const wait = ms => new Promise(r => setTimeout(r, ms));
await wait(Number(process.env.WAIT || 15000));
for (const k of keys.split(',').filter(Boolean)) { p.write(k === 'down' ? '\x1b[B' : k); await wait(700); }
await wait(800);
const b = term.buffer.active;
const out = [];
for (let i = 0; i < rows; i++) out.push(b.getLine(i)?.translateToString(true) ?? '');
console.log(out.join('\n'));
p.kill();
process.exit(0);
