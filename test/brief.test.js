import {test} from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync, mkdtempSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {lastMessage, briefOf} from '../src/brief.js';

test('last assistant text of a transcript, and the block written for the panel', () => {
  const path = join(mkdtempSync(join(tmpdir(), 'brief-')), 't.jsonl');
  const line = (type, content) => JSON.stringify({type, message: {content}});
  writeFileSync(path, [
    line('assistant', [{type: 'text', text: 'old'}]),
    line('assistant', [{type: 'text', text: 'Hecho.\n\n## Para Diego\nAcción: elegir A o B'}, {type: 'tool_use', id: 'x', input: {}}]),
    line('user', [{type: 'tool_result', tool_use_id: 'x', content: 'ok'}]),
  ].join('\n') + '\n');
  const text = lastMessage(path);
  assert.match(text, /Para Diego/);
  assert.equal(briefOf(text), 'Acción: elegir A o B');
  assert.equal(briefOf('no block'), 'no block');
});
