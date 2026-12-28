// The tool and its accompanying guide enter the public catalog together.
export { costGuide as guide } from 'virtual:posts';
export const calculatorPath = '/tools/claude-code-cost/';
export const calculatorName = {
  zh: 'Claude Code Token 费用计算器', en: 'Claude Code token cost calculator',
};
export const calculatorSummary = {
  zh: '按 Claude API 标准费率估算普通输入、输出、缓存读取和两种缓存写入的费用。手填、粘贴 /usage 单行或 API 用量 JSON，查看分项金额和无缓存对照。',
  en: 'Estimate Claude API costs for input, output, cache reads and writes. Enter counts or paste a /usage row or API usage JSON to compare against uncached input.',
};
