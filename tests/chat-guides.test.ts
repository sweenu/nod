import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { createSkillLibrary } from '../src/providers/pi/skills.ts';
import { systemPrompt } from '../src/runtime/prompt.ts';
import type { WorkspaceSession } from '../src/ports/computer.ts';

test('a guide marked chat runs in chat: the chat prompt flags it, task prompts do not', async () => {
  const root = await mkdtemp(join(tmpdir(), 'nod-chat-guides-'));
  try {
    for (const [name, extra] of [
      ['live-triage', 'chat: true\n'],
      ['research', ''],
    ]) {
      await mkdir(join(root, name));
      await writeFile(
        join(root, name, 'SKILL.md'),
        `---\nname: ${name}\ndescription: Synthetic ${name} guide.\n${extra}---\nBody`,
      );
    }
    const library = createSkillLibrary(root);
    assert.equal(library.chat?.('live-triage'), true);
    assert.equal(library.chat?.('research'), false);

    const workspace = { path: '/workspace', instructions: '' } as WorkspaceSession;
    const chat = systemPrompt(workspace, library);
    assert.match(chat, /live-triage \(in chat\)/);
    assert.doesNotMatch(chat, /research \(in chat\)/);
    assert.match(chat, /Guides marked \(in chat\) run here/);

    const task = { id: 't', title: 'Synthetic', brief: '', doneWhen: 'Done', revision: 1 };
    for (const prompt of [
      systemPrompt(workspace, library, task),
      systemPrompt(workspace, library, undefined, true),
    ])
      assert.doesNotMatch(prompt, /\(in chat\)/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
