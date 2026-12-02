import {openSync, readSync, closeSync, statSync} from 'node:fs';

// What a session last said, for the side panel: the text of its last
// assistant message. Read from the end of the transcript; cached per size.
const cache = new Map();
const TAIL = 512 * 1024;

function tail(path, size) {
  const len = Math.min(size, TAIL);
  const buf = Buffer.alloc(len);
  const fd = openSync(path, 'r');
  try { readSync(fd, buf, 0, len, size - len); } finally { closeSync(fd); }
  return buf.toString('utf8');
}

const textOf = content => (typeof content === 'string' ? content
  : Array.isArray(content) ? content.filter(p => p.type === 'text').map(p => p.text).join('\n') : '');

export function lastMessage(path) {
  if (!path) return '';
  let size;
  try { size = statSync(path).size; } catch { return ''; }
  const hit = cache.get(path);
  if (hit?.size === size) return hit.text;
  const lines = tail(path, size).split('\n');
  let text = '';
  for (let i = lines.length - 1; i >= 0 && !text; i--) {
    if (!lines[i].includes('"assistant"')) continue;
    let e;
    try { e = JSON.parse(lines[i]); } catch { continue; }
    if (e.type === 'assistant' && !e.isSidechain) text = textOf(e.message?.content).trim();
  }
  cache.set(path, {size, text});
  return text;
}

// A "## Para Diego" / "## For you" block the session wrote for this panel,
// else the whole message.
export function briefOf(text) {
  const m = /^#{1,3}\s*(Para \w+|For you)\s*$/im.exec(text || '');
  return m ? text.slice(m.index + m[0].length).trim() : (text || '');
}
