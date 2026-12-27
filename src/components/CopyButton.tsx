import { useEffect, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function CopyButton({ value, label }: { value: string; label: string }) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const zh = useLanguage().language === 'zh';
  const messages = {
    idle: '',
    copied: zh ? '已复制' : 'Copied',
    manual: zh ? '请选中文字复制' : 'Select the text to copy',
  };

  useEffect(() => {
    if (status === 'idle') return;
    const timeout = window.setTimeout(() => setStatus('idle'), 2400);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }

  return (
    <span className="copy-wrap">
      <button className="icon-button copy-button" type="button" aria-label={label} title={label} onClick={copy}>
        {status === 'copied' ? <Check size={18} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
      </button>
      <span className="copy-hint" role="status">{messages[status]}</span>
    </span>
  );
}
