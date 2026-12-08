import assert from 'node:assert/strict';
import test from 'node:test';
import { threadSessionAffinity } from '../src/providers/pi/index.ts';

test('OpenAI-style requests from every session of a thread share one session ID', () => {
  const chat = { sessionId: 'chat-session', cacheRetention: 'short' as const };
  const task = { sessionId: 'task-session' };
  for (const api of ['openai-codex-responses', 'openai-responses']) {
    const fromChat = threadSessionAffinity(api, chat, 'thread-a');
    const fromTask = threadSessionAffinity(api, task, 'thread-a');
    assert.equal(fromChat?.sessionId, fromTask?.sessionId);
    assert.equal(fromChat?.cacheRetention, 'short');
    assert.ok(!fromChat?.sessionId?.includes('thread-a'), 'the thread ID is not sent');
    assert.notEqual(threadSessionAffinity(api, task, 'thread-b')?.sessionId, fromTask?.sessionId);
  }
});

test('other providers and requests without a session keep their options', () => {
  const task = { sessionId: 'task-session' };
  assert.equal(threadSessionAffinity('anthropic-messages', task, 'thread-a'), task);
  const none: { sessionId?: string; cacheRetention: string } = { cacheRetention: 'none' };
  assert.equal(threadSessionAffinity('openai-codex-responses', none, 'thread-a'), none);
  assert.equal(threadSessionAffinity('openai-codex-responses', undefined, 'thread-a'), undefined);
});
