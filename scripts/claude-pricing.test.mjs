import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dollars, estimate, example, exampleModel, fields, longHaiku, mapFields, maxCount,
  modelNames, models, promptLength, rateFor, readUsage, sample, tokenCount,
} from '../src/data/claudePricing.ts';

const empty = mapFields(() => 0);
const price = (counts, model = exampleModel) => estimate(counts, rateFor(model, counts));
const asJson = usage => JSON.stringify({ usage });
const basic = { input_tokens: 27, output_tokens: 24481, cache_read_input_tokens: 902153 };

test('the 22 recorded responses first cross one million at the last response', () => {
  assert.equal(sample.length, 22);
  assert.equal(sample[18].output, 15570);
  assert.equal(dollars(price(sample[18]).costs.output, 9), '$0.38925');
  assert.equal(dollars(price(sample[18]).total, 9), '$0.44669225');
  assert.deepEqual(example, { input: 27, read: 902153, write5: 73805, write60: 0, output: 24481 });
  assert.equal(promptLength(example), 975985);
  assert.equal(price(example).tokens, 1000466);
  assert.equal(price(example).tokens - price(sample[21]).tokens, 925421);
  assert.deepEqual(price(example).costs, {
    input: 135000n, read: 451076500n, write5: 461281250n, write60: 0n, output: 612025000n,
  });
  assert.equal(price(example).total, 1524517750n);
  assert.equal(price(example).delta, 3967432250n);
  assert.equal(price(example).noCache, 5491950000n);
  assert.equal(dollars(price(example).total), '$1.5245');
  assert.equal(dollars(price(example).total, 9), '$1.52451775');
  assert.equal(dollars(price(sample[0]).total), '$0.1965');
  assert.equal(dollars(price(sample[0]).delta), '−$0.0381');
  assert.equal(dollars(price(sample[1]).total), '$0.0207');
  assert.equal(dollars(price(sample[1]).delta), '$0.1368');
});

test('cost comparisons hold output fixed and count each cached token once', () => {
  for (const model of modelNames) {
    const rates = models[model];
    assert.ok(sample.every(row => rateFor(model, row) === rates));
    const lines = sample.map(row => price(row, model));
    const aggregate = estimate(example, rates);
    for (const key of ['total', 'delta', 'tokens', 'noCache']) {
      assert.equal(lines.map(row => row[key]).reduce((a, b) => a + b), aggregate[key], model + ' ' + key);
    }
    for (const key of fields) {
      const q = price({ ...empty, [key]: 1_000_000 }, model);
      const r = model === 'Haiku 5.5' && key !== 'output' ? longHaiku : rates;
      assert.equal(q.total, BigInt(r[key] * 1e9));
      assert.equal(q.noCache, BigInt((key === 'output' ? r.output : r.input) * 1e9));
    }
    assert.equal(price(empty, model).total, 0n);
    assert.equal(price({ ...empty, output: maxCount }, model).total, BigInt(maxCount) * BigInt(rates.output * 1000));
  }
});

test('Haiku 5.5 uses all input for its per-request threshold and excludes output', () => {
  const u = { input: 10, write5: 10, write60: 10, read: 99_970, output: 8000 };
  assert.equal(rateFor('Haiku 5.5', u), models['Haiku 5.5']);
  assert.equal(rateFor('Haiku 5.5', { ...u, write60: 11 }), longHaiku);
  assert.equal(price({ ...u, input: 11 }, 'Haiku 5.5').costs.output, 20_000_000n);
  assert.equal(dollars(price({ ...empty, read: 1 }, 'Haiku 5.5').total), '$0.00000001');
  assert.equal(dollars(0n), '$0.00');
});

test('token input handles compact notation but rejects ambiguous and fractional counts', () => {
  for (const [text, n] of [['', 0], [' 1，500 ', 1500], ['1.2K', 1200], ['0.000001M', 1],
    ['3.100k', 3100], ['1,111,111', 1111111], ['2M', 2e6], [String(maxCount), maxCount]]) {
    assert.equal(tokenCount(text), n, text);
  }
  for (const text of ['-1', '3e2', '1,20', '2.5', '0.0001k', '1,23,456', '1 000', '1k2', String(maxCount + 1)]) {
    assert.ok(Number.isNaN(tokenCount(text)), text);
  }
});

test('API imports use the split durations without double counting the write total', () => {
  const usage = { ...basic, cache_creation_input_tokens: 73805,
    cache_creation: { ephemeral_1h_input_tokens: 0, ephemeral_5m_input_tokens: 73805 } };
  assert.deepEqual(readUsage(JSON.stringify(usage)).usage, example);
  for (const model of ['anthropic/claude-opus-4.7', 'claude-opus-4-7', 'claude-opus-4-7-20260416']) {
    const record = readUsage(JSON.stringify({ model, usage }));
    assert.equal(record.model, exampleModel);
    assert.deepEqual(record.usage, example);
  }
  const split = readUsage(asJson({ ...basic,
    cache_creation: { ephemeral_1h_input_tokens: 42, ephemeral_5m_input_tokens: 83 } }));
  assert.deepEqual(split.usage, { ...example, write5: 83, write60: 42 });
  const unsplit = asJson({ ...basic, cache_creation_input_tokens: 73805 });
  assert.equal(readUsage(unsplit).error, 'ttl');
  assert.deepEqual(readUsage(unsplit, 'write5').usage, example);
  assert.deepEqual(readUsage(unsplit, 'write60').usage, { ...example, write60: 73805, write5: 0 });
});

test('invalid records cannot silently change the estimate', () => {
  assert.equal(readUsage('{"usage":').error, 'format');
  assert.equal(readUsage('[{},{}]').error, 'format');
  assert.equal(readUsage(asJson({ output_tokens: 400 })).error, 'format');
  assert.equal(readUsage(JSON.stringify({ model: 'unknown', usage: basic })).error, 'model');
  assert.equal(readUsage(asJson({ ...basic, cache_creation_input_tokens: 9,
    cache_creation: { ephemeral_1h_input_tokens: 5, ephemeral_5m_input_tokens: 5 } })).error, 'split');
  for (const n of [0.1, -1, '3', null, maxCount + 1]) {
    assert.equal(readUsage(asJson({ ...basic, input_tokens: n })).error, 'count');
    assert.equal(readUsage(asJson({ ...basic, cache_creation: { ephemeral_5m_input_tokens: n } })).error, 'count');
  }
});

test('/usage import accepts one row, ignores a quoted price and asks about ambiguous durations', () => {
  const row = 'claude-opus-4-7: 27 input, 24,481 output, 902,153 cache read, 73,805 cache write ($4.99)';
  assert.equal(readUsage(row).error, 'ttl');
  assert.deepEqual(readUsage(row, 'write5').usage, example);
  assert.equal(readUsage(row, 'write5').fromSession, true);
  const k = 'claude-sonnet-4-6: 1.2k input, 5.3k output, 940.0k cache read, 50.0k cache write';
  const result = readUsage(k, 'write60');
  assert.equal(result.model, 'Sonnet 4.6');
  assert.deepEqual(result.usage, { input: 1200, output: 5300, read: 940000, write5: 0, write60: 50000 });
  assert.equal(readUsage(k.replace('sonnet-4-6', 'haiku-5-5')).error, 'tier');
  assert.equal(readUsage(k + '\n' + row).error, 'format');
  assert.equal(readUsage(k.replace('940.0k', '94.0.0k')).error, 'count');
});
