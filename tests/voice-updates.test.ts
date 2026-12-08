import assert from 'node:assert/strict';
import test from 'node:test';
import { spokenUpdate } from '../src/server/voice-calls.ts';

test('a Nod message ending with a question has the voice model delegate the answer', () => {
  const asks = spokenUpdate({
    text: 'Suivant : **Adria** sur WhatsApp.\n\n> Hello!\n\nTu veux répondre, archiver ou passer ?',
    files: 0,
    approval: false,
  });
  assert.match(asks, /delegate their answer/);
  const tells = spokenUpdate({ text: 'Boîte vide.', files: 0, approval: false });
  assert.doesNotMatch(tells, /delegate their answer/);
});
