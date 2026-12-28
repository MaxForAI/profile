// Standard Claude API, global routing, USD per million tokens. No plan,
// service-tier, server-tool, reseller or regional adjustments.
export const priceSource = 'https://platform.claude.com/docs/en/about-claude/pricing';
export const cacheSource = 'https://platform.claude.com/docs/en/build-with-claude/prompt-caching';
export const checkedOn = '2026-12-29';
export const fields = ['input', 'read', 'write5', 'write60', 'output'] as const;
export type Field = typeof fields[number];
export type Usage = Record<Field, number>;
export type Values = Record<Field, string>;
export const maxCount = 999_999_999_999;

export function mapFields<T>(fn: (key: Field) => T): Record<Field, T> {
  return { input: fn('input'), read: fn('read'), write5: fn('write5'), write60: fn('write60'), output: fn('output') };
}

function rates(input: number, read: number, output: number): Usage {
  return { input, read, write5: input * 1.25, write60: input * 2, output };
}

// Read prices vary even within a model family. Never infer them from a
// single multiplier. Haiku 5.5 is tiered by the input of each request.
export const models = {
  'Opus 4.7': rates(5, 0.5, 25),
  'Opus 5.6': rates(4, 0.2, 20),
  'Sonnet 5.6': rates(2, 0.1, 10),
  'Haiku 5.5': rates(0.1, 0.01, 0.5),
  'Fable 5.2': rates(8, 0.2, 40),
  'Opus 5.5': rates(4, 0.2, 20),
  'Sonnet 5.5': rates(2, 0.1, 10),
  'Fable 5.1': rates(10, 0.25, 50),
  'Fable 5': rates(10, 1, 50),
  'Opus 5': rates(5, 0.5, 25),
  'Sonnet 5': rates(2, 0.2, 10),
  'Opus 4.8': rates(5, 0.5, 25),
  'Opus 4.6': rates(5, 0.5, 25),
  'Sonnet 4.6': rates(3, 0.3, 15),
  'Haiku 4.5': rates(1, 0.1, 5),
  'Opus 4.5': rates(5, 0.5, 25),
  'Sonnet 4.5': rates(3, 0.3, 15),
};
export type Model = keyof typeof models;
export const modelNames = Object.keys(models) as Model[];
export const exampleModel: Model = 'Opus 4.7';
export const longHaiku = rates(0.5, 0.05, 2.5);

// First 22 unique Opus responses, ordered by response-file write time, from
// the May 19 CRM coding run. Counts only, never messages, ids or raw logs.
const observations = [
  [6, 0, 30486, 0, 236],
  [1, 30486, 270, 0, 149],
  [1, 30756, 313, 0, 103],
  [1, 31069, 225, 0, 111],
  [1, 31294, 1164, 0, 112],
  [1, 32458, 341, 0, 219],
  [1, 32799, 4818, 0, 725],
  [1, 37617, 944, 0, 117],
  [1, 38561, 363, 0, 118],
  [1, 38924, 601, 0, 117],
  [1, 39525, 695, 0, 119],
  [1, 40220, 751, 0, 118],
  [1, 40971, 754, 0, 119],
  [1, 41725, 472, 0, 136],
  [1, 42197, 5444, 0, 982],
  [1, 47641, 1299, 0, 107],
  [1, 48940, 156, 0, 195],
  [1, 49096, 566, 0, 799],
  [1, 49662, 5217, 0, 15570],
  [1, 54879, 15653, 0, 2176],
  [1, 70532, 2269, 0, 914],
  [1, 72801, 1004, 0, 1239],
];
export const sample: Usage[] = observations.map(([input, read, write5, write60, output]) =>
  ({ input, read, write5, write60, output }));
export const example = mapFields(key => sample.reduce((n, row) => n + row[key], 0));

export function promptLength(u: Usage) {
  return u.input + u.read + u.write5 + u.write60;
}

export function rateFor(model: Model, u: Usage) {
  return model === 'Haiku 5.5' && promptLength(u) > 100_000 ? longHaiku : models[model];
}

// Use integer nanodollars to keep even the smallest units exact.
export function estimate(u: Usage, r: Usage) {
  const charge = (n: number, unitPrice: number) => BigInt(n) * BigInt(Math.round(unitPrice * 1000));
  const costs = mapFields(k => charge(u[k], r[k]));
  const total = fields.reduce((s, k) => s + costs[k], 0n);
  const noCache = charge(promptLength(u), r.input) + costs.output;
  return { costs, total, noCache, delta: noCache - total, tokens: promptLength(u) + u.output };
}

export function dollars(nano: bigint, places = 4) {
  const abs = nano < 0n ? -nano : nano;
  const digits = abs > 0n && abs < 10n ** BigInt(9 - places) ? 9 : places;
  const unit = 10n ** BigInt(9 - digits);
  const parts = (abs + unit / 2n) / unit;
  const base = 10n ** BigInt(digits);
  const fraction = String(parts % base).padStart(digits, '0').replace(/0+$/, '').padEnd(2, '0');
  return (nano < 0n ? '−$' : '$') + (parts / base).toLocaleString('en-US') + '.' + fraction;
}

export function tokenCount(raw: string) {
  const s = raw.trim().replace(/，/g, ',');
  if (!s) return 0;
  const match = /^(\d+|\d{1,3}(?:,\d{3})+)(?:\.(\d+))?([kKmM]?)$/.exec(s);
  if (!match) return NaN;
  const digits = match[3].toLowerCase() === 'k' ? 3 : match[3] ? 6 : 0;
  const fraction = (match[2] ?? '').replace(/0+$/, '');
  if (fraction.length > digits) return NaN;
  const n = Number(match[1].replace(/,/g, '') + fraction.padEnd(digits, '0'));
  return Number.isSafeInteger(n) && n <= maxCount ? n : NaN;
}

function object(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function lookupModel(value: string) {
  const name = value.toLowerCase().replace(/^anthropic\//, '').replace(/^claude[- ]/, '')
    .replace(/-\d{8}$/, '').replace(/[\s.]/g, '-');
  return modelNames.find(k => k.toLowerCase().replace(/[\s.]/g, '-') === name);
}

// A /usage row is a per-model session total and may contain rounded numbers.
// A Messages API usage object describes a single request.
function sessionRow(text: string) {
  const row = /^([a-z0-9 ./_-]+):\s*([\d,.]+[km]?)\s+input,\s*([\d,.]+[km]?)\s+output,\s*([\d,.]+[km]?)\s+cache read,\s*([\d,.]+[km]?)\s+cache write(?:\s*\(\$[\d.,]+\))?$/i.exec(text.trim());
  if (!row) return;
  return {
    model: row[1].trim(),
    input_tokens: tokenCount(row[2]),
    output_tokens: tokenCount(row[3]),
    cache_read_input_tokens: tokenCount(row[4]),
    cache_creation_input_tokens: tokenCount(row[5]),
  };
}

// Never guess the lifetime when the source shows only a single write total.
export function readUsage(text: string, ttl?: 'write5' | 'write60') {
  const row = sessionRow(text);
  let data: unknown;
  try { data = row ?? JSON.parse(text); } catch { return { error: 'format' } as const; }
  if (!object(data)) return { error: 'format' } as const;
  const u = 'usage' in data ? data.usage : data;
  if (!object(u) || !('input_tokens' in u && 'output_tokens' in u)) return { error: 'format' } as const;
  const model = typeof data.model === 'string' ? lookupModel(data.model) : undefined;
  if ('model' in data && !model) return { error: 'model' } as const;
  const valid = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n <= maxCount;
  const input = u.input_tokens, output = u.output_tokens;
  const read = u.cache_read_input_tokens === undefined ? 0 : u.cache_read_input_tokens;
  const written = u.cache_creation_input_tokens;
  if (!valid(input) || !valid(output) || !valid(read) || (written !== undefined && !valid(written))) {
    return { error: 'count' } as const;
  }
  if (row && model === 'Haiku 5.5' && input + read + (written ?? 0) > 100_000) {
    return { error: 'tier' } as const;
  }
  const split = u.cache_creation;
  let write5 = 0, write60 = 0;
  if (split != null) {
    if (!object(split) || !('ephemeral_5m_input_tokens' in split || 'ephemeral_1h_input_tokens' in split)) {
      return { error: 'format' } as const;
    }
    const a = 'ephemeral_5m_input_tokens' in split ? split.ephemeral_5m_input_tokens : 0;
    const b = 'ephemeral_1h_input_tokens' in split ? split.ephemeral_1h_input_tokens : 0;
    if (!valid(a) || !valid(b)) return { error: 'count' } as const;
    if (written !== undefined && written !== a + b) return { error: 'split' } as const;
    write5 = a;
    write60 = b;
  } else if (written) {
    if (!ttl) return { error: 'ttl', model, input, output, read, written } as const;
    if (ttl === 'write5') write5 = written;
    else write60 = written;
  }
  return { model, usage: { input, read, write5, write60, output }, fromSession: !!row } as const;
}
