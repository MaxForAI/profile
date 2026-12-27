import { useLanguage } from '../context/LanguageContext';

export function Brand() {
  return (
    <span className="brand">
      <svg viewBox="0 0 44 30" fill="currentColor" aria-hidden="true">
        <path d="M1 28 16 2h7l2.2 11L31.5 2H38l5 26h-8l-2.8-14.8L23.7 28h-4.2L16.7 13.3 8.2 28Z" />
      </svg>
      <span>MaxForAI</span>
    </span>
  );
}

export function SectionTitle({ id, zh, en }: { id: string; zh: string; en: string }) {
  const chinese = useLanguage().language === 'zh';
  return (
    <h2 id={id}>
      {chinese ? zh : en}
      {chinese && <span className="section-en" aria-hidden="true" lang="en">{en}</span>}
    </h2>
  );
}
