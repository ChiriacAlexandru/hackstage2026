import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canonicalize, mergeCreative } from '../src/ai-studio/schemas/advertisement-script.schema';
import { contextHash } from '../src/ai-studio/services/campaign-context.service';
import { interpretResponse } from '../src/ai-studio/providers/openai.provider';
import { scriptFixture } from './fixtures/script';
const context = {
  campaign: {
    durationSeconds: 15,
    language: 'ro',
    aspectRatio: '9:16',
    channels: ['instagram'],
    targetAudience: 'Adults',
  },
};
test('scene validation and one authoritative representation', () => {
  const content = scriptFixture(context);
  content.script = 'Conflicting aggregate';
  const parsed = canonicalize(content, 15, 'ro', '9:16');
  assert.equal(parsed.script, content.scenes[0].dialogue);
  assert.equal(parsed.imagePrompt, parsed.scenes[0].imagePrompt);
  const edit = canonicalize(mergeCreative(parsed, { script: 'Text nou.' }), 15, 'ro', '9:16');
  assert.equal(edit.scenes[0].dialogue, 'Text nou.');
  for (const change of [
    { scenes: [{ ...content.scenes[0], startSecond: 2 }] },
    { scenes: [{ ...content.scenes[0], sceneNumber: 2 }] },
    { scenes: [{ ...content.scenes[0], endSecond: 14 }] },
    { durationSeconds: 30 },
    { script: '' },
    { scenes: [] },
    { scenes: [{ ...content.scenes[0], audioScript: '[happy] Test' }] },
    { scenes: [{ ...content.scenes[0], dialogue: 'word '.repeat(60) }] },
    { imagePrompt: '' },
  ])
    assert.throws(() => canonicalize({ ...content, ...change }, 15, 'ro', '9:16'));
  assert.throws(() => canonicalize({ ...content, unexpected: 'secret' }, 15, 'ro', '9:16'));
});
test('hash is canonical and includes relevant context changes', () => {
  assert.equal(contextHash({ b: 2, a: 1 }), contextHash({ a: 1, b: 2 }));
  assert.notEqual(contextHash({ a: 1 }), contextHash({ a: 2 }));
});
test('creative platform cannot exceed campaign channel scope', () => {
  const content = scriptFixture(context);
  assert.throws(
    () => canonicalize({ ...content, platform: 'Facebook' }, 15, 'ro', '9:16', ['instagram']),
    /CHANNEL_SCOPE_MISMATCH/,
  );
  assert.doesNotThrow(() => canonicalize(content, 15, 'ro', '9:16', ['instagram']));
});
test('provider refuses incomplete, refusal and invalid outputs explicitly', () => {
  assert.throws(
    () => interpretResponse({ status: 'incomplete', output: [] }),
    /INCOMPLETE_RESPONSE/,
  );
  assert.throws(
    () =>
      interpretResponse({
        status: 'completed',
        output: [{ type: 'message', content: [{ type: 'refusal' }] }],
      }),
    /MODEL_REFUSAL/,
  );
  assert.throws(
    () => interpretResponse({ status: 'completed', output: [] }),
    /INVALID_STRUCTURED_OUTPUT/,
  );
  assert.equal(
    interpretResponse({
      status: 'completed',
      output_parsed: { test: 1 },
      model: 'configured-model',
      usage: { input_tokens: 10, output_tokens: 20 },
    }).inputTokens,
    10,
  );
});
