import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Braces, ChevronDown, RotateCcw, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import Link from '../components/SiteLink';
import CopyButton from '../components/CopyButton';
import { calculatorName, calculatorPath } from '../data/calculator';
import {
  cacheSource, checkedOn, dollars, estimate, example, exampleModel, fields, longHaiku, mapFields,
  modelNames, models, priceSource, rateFor, readUsage, sample, tokenCount, type Field, type Model,
  type Usage, type Values,
} from '../data/claudePricing';
import { postsByLanguage } from '../data/writing';
import '../calculator.css';

const labels = {
  zh: { input: '普通输入', read: '缓存读取', write5: '缓存写入 · 5 分钟', write60: '缓存写入 · 1 小时', output: '输出' },
  en: { input: 'Uncached input', read: 'Cache reads', write5: '5-minute writes', write60: '1-hour writes', output: 'Output' },
};
const errors = {
  format: ['请粘贴 /usage 里一个模型的完整用量行，或含 input_tokens 和 output_tokens 的 JSON。', 'Paste one complete model row from /usage or JSON with input_tokens and output_tokens.'],
  count: ['请使用不超过 12 位的非负整数。', 'Use non-negative whole numbers up to 12 digits.'],
  split: ['写入总数和两种时长的合计不一致，请核对原始数据。', 'The write total differs from the two TTL counts. Check your source.'],
  ttl: ['没有分时长的写入数据。全部写入使用同一时长时可直接选择，混合写入请手填。', 'Missing write durations. Pick a lifetime only if all writes used it. Enter mixed writes manually.'],
  tier: ['Haiku 5.5 按单次请求计价。会话总输入超过 100,000，请逐条使用 API 用量。', 'Haiku 5.5 prices vary by request size. For session input over 100,000, use individual API records.'],
  model: ['无法识别该模型，请核对模型名和下方费率表。', 'Unrecognized model. Check the name against the model selector.'],
};
const presets = [example, ...sample];
const format = (n: number) => n.toLocaleString('en-US');
const valuesFor = (u: Usage) => mapFields(k => format(u[k]));
const plainUsage = JSON.stringify({
  input_tokens: sample[0].input, output_tokens: sample[0].output, cache_read_input_tokens: 0,
  cache_creation: { ephemeral_5m_input_tokens: sample[0].write5, ephemeral_1h_input_tokens: 0 },
}, null, 2);

type ImportIssue = Extract<ReturnType<typeof readUsage>, { error: string }>;

function UsageImport({ onUse, onClose, model }: {
  onUse: (usage: Usage, model: Model, fromSession: boolean) => void; onClose: () => void; model: Model;
}) {
  const zh = useLanguage().language === 'zh';
  const [text, setText] = useState('');
  const [issue, setIssue] = useState<ImportIssue>();
  function bound(ttl: 'write5' | 'write60') {
    if (issue?.error !== 'ttl') return;
    const { input, output, read, written } = issue;
    const u = { input, output, read, write5: 0, write60: 0, [ttl]: written };
    return dollars(estimate(u, rateFor(issue.model ?? model, u)).total, 6);
  }
  function apply(ttl?: 'write5' | 'write60') {
    const result = readUsage(text, ttl);
    if (result.error) setIssue(result);
    else onUse(result.usage, result.model ?? model, result.fromSession);
  }
  return <div className="usage-import" id="usage-import">
    <label htmlFor="usage-json">{zh ? '粘贴 /usage 的单个模型行或 API 用量 JSON' : 'Paste one model row from /usage or API usage JSON'}</label>
    <p>{zh ? '只在本页解析，不要粘贴密钥、对话或代码。未提供模型时沿用当前选择。'
      : 'Processed locally. Omit keys, messages and code. Without a model name, the current selection is used.'}</p>
    <textarea autoFocus spellCheck={false} id="usage-json" rows={4} value={text}
      placeholder="claude-opus-4-7: 27 input, 24.5k output, 902.2k cache read, 73.8k cache write"
      autoComplete="off" onChange={e => { setText(e.target.value); setIssue(undefined); }} />
    {issue && <p role="alert">{errors[issue.error][zh ? 0 : 1]}</p>}
    <div className="import-actions">
      {issue?.error === 'ttl' ? <>
        <button type="button" onClick={() => apply('write5')}>{zh ? '全部 5 分钟' : 'All 5 min'} · {bound('write5')}</button>
        <button type="button" onClick={() => apply('write60')}>{zh ? '全部 1 小时' : 'All 1 hour'} · {bound('write60')}</button>
      </> : <button type="button" disabled={!text.trim()} onClick={() => apply()}>{zh ? '填入用量' : 'Use counts'}</button>}
      <button type="button" onClick={onClose}>{zh ? '取消' : 'Cancel'}</button>
    </div>
  </div>;
}

function CostReceipt({ usage, rates, model, invalid, quote, record }: {
  record?: number;
  usage: Usage; rates: Usage; model: Model; invalid: boolean; quote: ReturnType<typeof estimate>;
}) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const names = labels[language];
  const { total, delta, costs, noCache, tokens } = quote;
  const value = invalid ? '—' : dollars(total);
  const comparison = delta < 0n ? (zh ? '多花' : 'More') : (zh ? '节省' : 'Less');
  const summary = [
    calculatorName[language] + ' · ' + model + (record ? ' · #' + record : ''),
    ...fields.map(k => names[k] + '  ' + format(usage[k]) + ' × $' + rates[k] + '/MTok = ' + dollars(costs[k], 9)),
    (zh ? '标准价估算' : 'Standard estimate') + '  ' + dollars(total, 9) + ' USD',
    (zh ? '不使用缓存' : 'Without caching') + '  ' + dollars(noCache, 9) + ' USD',
    checkedOn + ' · ' + priceSource,
  ].join('\n');
  return <aside id="breakdown" className="receipt" aria-labelledby="estimate-heading" tabIndex={-1}>
    <div className="receipt-top">
      <h2 id="estimate-heading">{zh ? '预估费用' : 'Estimated cost'} <span>USD</span></h2>
      {!invalid && <CopyButton key={summary} value={summary} label={zh ? '复制费用明细' : 'Copy cost breakdown'} />}
    </div>
    <output className="receipt-price" aria-label={zh ? '预估美元费用' : 'Estimated USD'} aria-live="polite"
      style={{ fontSize: 'min(68px, ' + Math.min(17, 158 / value.length) + 'cqw)' }}>{value}</output>
    <p className="receipt-caption">{model}{record ? ' · #' + record : ''} · {invalid ? (zh ? '请检查用量' : 'Check token counts') : format(tokens) + ' tokens'}</p>
    <div className="cost-stripe" aria-hidden="true">
      {!invalid && total > 0n && fields.map(k => costs[k] > 0n &&
        <i key={k} className={'ink-' + k} style={{ flexGrow: Number(costs[k]) }} />)}
    </div>
    <dl className="cost-lines">
      {fields.map(k => <div key={k}>
        <dt><i className={'ink-' + k} />{names[k]}</dt>
        <dd title={invalid ? undefined : dollars(costs[k], 9)}>{invalid ? '—' : dollars(costs[k], 6)}</dd>
      </div>)}
    </dl>
    <div className="cost-compare">
      <span>{zh ? '相同用量，不走缓存' : 'Same usage, no cache'}</span>
      <span>{invalid ? '—' : dollars(noCache)}</span>
    </div>
    <p className="cost-impact">
      {invalid ? (zh ? '改正输入后即可重新估算。' : 'Fix the counts to see a new estimate.')
        : delta === 0n ? (zh ? '缓存未改变预估费用。' : 'No change from caching.')
        : zh ? '按这组用量，使用缓存' + comparison + ' ' + dollars(delta < 0n ? -delta : delta) + '。'
        : dollars(delta < 0n ? -delta : delta) + ' ' + comparison.toLowerCase() + ' with caching.'}
    </p>
  </aside>;
}

function PricingNotes({ onSelect, record }: { onSelect: (n: number) => void; record?: number }) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const headings = zh ? ['输入', '读取', '写 5m', '写 1h', '输出'] : ['Input', 'Read', 'Write 5m', 'Write 1h', 'Output'];
  return <div className="cost-notes">
    <details>
      <summary>{zh ? '这些数字从哪里找？' : 'Where do I find the counts?'}<ChevronDown size={17} /></summary>
      <p>{zh ? <>在 Claude Code 输入 <code>/usage</code>，复制 Session 下某个模型的一整行，点「粘贴用量」。如果看不出写入时长，可以先对照两种时长的估算。API 响应的 <code>usage</code> 提供更细的拆分。</>
        : <>Run <code>/usage</code> in Claude Code. Copy a model row under Session and choose Paste usage. If write lifetimes are missing, compare both estimates. The API response’s <code>usage</code> has more detail.</>}</p>
      <p>{zh ? <>普通输入只填 <code>input_tokens</code>。读取填 <code>cache_read_input_tokens</code>，输出填 <code>output_tokens</code>。写入用 <code>cache_creation</code> 里的 5 分钟和 1 小时两项，它们加起来就是 <code>cache_creation_input_tokens</code>，不要再加一次。</>
        : <>Enter only <code>input_tokens</code> as uncached input. Use <code>cache_read_input_tokens</code> for reads and <code>output_tokens</code> for output. The two lifetimes in <code>cache_creation</code> already add up to <code>cache_creation_input_tokens</code>. Count writes once.</>}</p>
      <pre dir="ltr">{plainUsage}</pre>
      <a className="text-link" href={'https://code.claude.com/docs/' + (zh ? 'zh-CN' : 'en') + '/costs'} target="_blank" rel="noopener noreferrer">{zh ? '查看 Claude Code 用量说明' : 'Claude Code usage guide'}<ArrowUpRight size={15} /></a>
    </details>
    <details>
      <summary>{zh ? '缓存和费用怎么算？' : 'How are cache and token costs calculated?'}<ChevronDown size={17} /></summary>
      <p>{zh ? '每项费用 = Token 数量 × 该项每百万单价 ÷ 1,000,000。先用原数相加，再四舍五入。无缓存对照把全部读取和写入改按普通输入计价，输出不变。首次写入可能更贵。'
        : 'Each line costs tokens × its rate per million ÷ 1,000,000. Totals use unrounded amounts. The comparison bills all reads and writes as regular input with output held fixed. A first write can cost more.'}</p>
      <p>{zh ? '只估算 Claude API 全球标准模式的文本 Token。请按模型分开计算，切换模型只比较同样的数量。未计入快速模式、批处理、地区加价、服务器工具、税费或第三方渠道差价。订阅套餐剩余额度和实际扣款以你的账户为准。'
        : 'Global, standard Claude API text rates only. Estimate models separately. Switching models holds counts fixed. Excludes fast mode, Batch, regional premiums, server tools, taxes and third-party pricing. Check your account for plan limits and actual charges.'}</p>
      <p>{zh ? 'Haiku 5.5 看单次请求的全部输入，包括缓存读写。超过 100,000 个输入 Token，整次请求使用较高费率。示例 22 次请求均在低档。'
        : 'For Haiku 5.5, all input including cache reads and writes counts toward the threshold. Above 100,000 input tokens, the higher prices apply to the whole request. Each of the 22 sample requests falls in the lower tier.'}</p>
      <a className="text-link" href={cacheSource} target="_blank" rel="noopener noreferrer">{zh ? '缓存文档' : 'Prompt caching'}<ArrowUpRight size={15} /></a>
    </details>
    <details id="sample">
      <summary>{zh ? '查看示例的 22 条原始用量' : 'Inspect all 22 sample usage records'}<ChevronDown size={17} /></summary>
      <p>{zh ? '2026 年 5 月 19 日 CRM 改版测试。按响应文件写入时间，取 coding 组前 22 条 Opus 4.7 响应的用量，逐条去重。仅保留五个计数。按当前价格复算，与当时的渠道账单可能有差异。'
        : 'May 19, 2026, CRM dashboard test. These are the first 22 distinct Opus 4.7 responses in the coding run, ordered by file write time. Only five counters are retained. Today’s rates may differ from the provider’s invoice at the time.'}</p>
      <p>{zh ? '点击序号可单独复算这条响应。第 19 条就是写 HTML 的那一次。' : 'Select a row number to price that response. No. 19 is the HTML edit.'}</p>
      <div className="sample-scroll" role="region" aria-label={zh ? '响应计数' : 'Response counts'} tabIndex={0}>
        <table><thead><tr><th scope="col">#</th>{headings.map((h, i) => <th scope="col" key={h} aria-label={labels[language][fields[i]]}>{h}</th>)}</tr></thead>
          <tbody>{sample.map((u, i) => <tr key={i}>
            <th scope="row"><button type="button" onClick={() => onSelect(i + 1)}
              aria-label={zh ? '复算第 ' + (i + 1) + ' 条响应' : 'Price response ' + (i + 1)}
              aria-pressed={record === i + 1}>{i + 1}</button></th>
            {fields.map(k => <td key={k}>{format(u[k])}</td>)}
          </tr>)}</tbody>
          <tfoot><tr><th scope="row">Σ</th>{fields.map(k => <td key={k}>{format(example[k])}</td>)}</tr></tfoot>
        </table>
      </div>
    </details>
  </div>;
}

export default function CostCalculator() {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const zh = language === 'zh';
  const [model, setModel] = useState<Model>(exampleModel);
  const [values, setValues] = useState<Values>(() => valuesFor(example));
  const [preset, setPreset] = useState<number | undefined>(0);
  const manual = preset === undefined;
  const [paste, setPaste] = useState(false);
  const [sessionRow, setSessionRow] = useState(false);
  const used = mapFields(k => tokenCount(values[k]));
  const invalid = fields.some(k => !Number.isFinite(used[k]));
  const u = invalid ? mapFields(() => 0) : used;
  // Each example response has less than 100k input. Never apply a tier
  // threshold to the sum of 22 requests. Manual tiered counts are per request.
  const rates = preset === 0 ? models[model] : rateFor(model, u);
  const quote = estimate(u, rates);
  const names = labels[language];
  const examples = zh ? ['22 次合计', '首次写入', '再次读取'] : ['All 22', 'First write', 'Next read'];
  const articles = postsByLanguage[language].filter(p => p.related === 'tokenless' && p.jump && !p.syndication);

  function start(index?: number) {
    setPreset(index);
    setSessionRow(false);
    setValues(index === undefined ? mapFields(() => '') : valuesFor(presets[index]));
    if (index !== undefined) setModel(exampleModel);
    setPaste(false);
  }
  function update(k: Field, text: string) {
    setPreset(undefined);
    setSessionRow(false);
    setValues(prev => ({ ...prev, [k]: text }));
  }
  function fill(usage: Usage, importedModel: Model, fromSession: boolean) {
    setModel(importedModel);
    setSessionRow(fromSession);
    setValues(valuesFor(usage));
    setPreset(undefined);
    setPaste(false);
  }
  const rateNote = preset === 0
    ? (zh ? '22 次示例的单次输入都未超过 100,000，按低档费率' : 'All 22 requests are in the lower tier at up to 100,000 input tokens each')
    : rates === longHaiku
    ? (zh ? '单次输入超过 100,000，按高档费率' : 'Above 100,000 input tokens, higher tier')
    : (zh ? '单次输入不超过 100,000，按低档费率' : 'Up to 100,000 input tokens, lower tier');

  return <main id="content" className="wrap cost-page">
    <div className="cost-nav">
      <Link className="text-link" to="/blog/"><ArrowLeft size={16} />{zh ? '全部文章' : 'All articles'}</Link>
      <a className="text-link" href={priceSource} target="_blank" rel="noopener noreferrer">
        {zh ? '官方费率' : 'API pricing'} · {checkedOn.replace(/-/g, '.')} <ArrowUpRight size={15} />
      </a>
    </div>
    <h1>{calculatorName[language]}</h1>
    <p className="cost-lead">{zh ? '按 Claude API 标准价估算。所有计算都在浏览器里完成，不上传用量数据。'
      : 'Estimate costs at standard Claude API rates. Your usage data stays in this browser.'}</p>
    <div className="cost-layout">
      <div className="cost-controls">
        <Link className="quick-total" to={calculatorPath + '#breakdown'}>
          <span>{paste ? (zh ? '当前估算' : 'Current') : (zh ? '预估费用' : 'Estimate')} · USD</span>
          <strong>{invalid ? '—' : dollars(quote.total)}</strong>
          <ArrowDown size={16} aria-hidden="true" />
        </Link>
        <div className="cost-actions">
          <h2>{zh ? 'Token 用量' : 'Token usage'}</h2>
          <button className="text-link" type="button" aria-expanded={paste} aria-controls={paste ? 'usage-import' : undefined} onClick={() => setPaste(!paste)}>
            {paste ? <X size={16} /> : <Braces size={16} />}{paste ? (zh ? '关闭' : 'Close') : (zh ? '粘贴用量' : 'Paste usage')}
          </button>
          <button className="text-link" type="button" onClick={() => start()}><RotateCcw size={14} />{zh ? '清空' : 'Clear'}</button>
        </div>
        {paste && <UsageImport model={model} onUse={fill} onClose={() => setPaste(false)} />}
        <label className="cost-model">
          <span>{zh ? '模型' : 'Model'}</span>
          <select value={model} onChange={e => setModel(e.target.value as Model)}>
            {modelNames.map(id => <option key={id} value={id}
              disabled={sessionRow && id === 'Haiku 5.5' && rateFor(id, u) === longHaiku}>Claude {id}</option>)}
          </select>
          <ChevronDown size={17} aria-hidden="true" />
        </label>
        {model === 'Haiku 5.5' && <p className="cost-tier">{rateNote}{zh ? '。手填时请逐次计算。' : '. Enter one request at a time.'}</p>}
        <div className="rate-head">
          <span>{zh ? '计费项' : 'Category'}</span>
          <span>{zh ? '美元 / 百万' : 'USD / 1M'}</span><span>Tokens</span>
        </div>
        {fields.map(k => {
          const error = !Number.isFinite(used[k]);
          return <div className="field-row" key={k}>
            <label className="cost-input">
              <span>{names[k]}</span>
              <span aria-hidden="true">{'$' + String(rates[k])}</span>
              <input aria-label={names[k]} type="text" inputMode="numeric" placeholder="0" autoComplete="off"
                aria-invalid={error} aria-describedby={error ? 'cost-error' : undefined} value={values[k]}
                onFocus={e => e.target.select()}
                onChange={e => update(k, e.target.value)}
                onBlur={() => {
                  if (!error && values[k]) setValues(prev => ({ ...prev, [k]: format(used[k]) }));
                }} />
            </label>
          </div>;
        })}
        {invalid && <p className="cost-error" id="cost-error" role="alert">{errors.count[zh ? 0 : 1]}</p>}
        <div className="cost-presets" role="group" aria-label={zh ? 'Opus 4.7 示例' : 'Opus 4.7 examples'}>
          <span>{zh ? '载入示例' : 'Examples'}</span>
          {examples.map((label, i) => <button key={i} type="button" onClick={() => start(i)}
            aria-pressed={preset === i && model === exampleModel}>{label}</button>)}
        </div>
        <p className="cost-help">{sessionRow
          ? (zh ? '已填入模型用量。/usage 里的 k 和 M 可能经过舍入，此处按显示值估算。' : 'Imported the model row. Estimates use the displayed counts, which /usage may round to k or M.')
          : manual
          ? (zh ? '不填按 0 计算。普通输入不含缓存读写，支持 1,200 或 1.2k。' : 'Blanks count as zero. Exclude cache tokens from regular input. Both 1,200 and 1.2k work.')
          : model !== exampleModel
            ? (zh ? '沿用 Opus 4.7 的示例数量，仅对比单价。不同模型实际分词可能不同。' : 'Using the Opus 4.7 counts for a rate comparison. Tokenization can vary by model.')
            : (zh ? '示例取自一次 CRM 改版的 Opus 4.7 用量。可以直接改数字。' : 'Real Opus 4.7 counts from a CRM redesign. Edit any field to try your own numbers.')}</p>
      </div>
      <CostReceipt usage={u} model={model} invalid={invalid} rates={rates} quote={quote} record={preset} />
    </div>
    <p className="cost-disclaimer">{zh ? '这里只估算 Token 费用。Pro、Max 等订阅套餐的额度和实际扣款，请以账户记录为准。'
      : 'Token estimates only. For Pro, Max and other subscriptions, check your account for limits and charges.'}</p>
    <PricingNotes record={model === exampleModel ? preset : undefined} onSelect={index => {
      start(index);
      document.getElementById('breakdown')?.focus({ preventScroll: true });
      navigate('#breakdown');
    }} />
    <nav className="cost-reading" aria-label={zh ? '相关文章' : 'Related guides'}>
      <h2>{zh ? '继续阅读' : 'Related guides'}</h2>
      {articles.map(p => <Link to={p.path} key={p.path}>{p.title}<ArrowRight size={20} className="forward-arrow" /></Link>)}
    </nav>
  </main>;
}
