/// <reference types="vite/client" />

declare module 'virtual:calculator-page' {
  const Calculator: import('react').ComponentType;
  export default Calculator;
}

declare module 'virtual:posts' {
  export interface ArchiveLink {
    title: string;
    date: string;
    channel: string;
    topic: string;
    sourceName: string;
    syndication: string;
    summary?: string;
    related?: string;
  }
  export const archiveLinks: ArchiveLink[];
  export const xNotes: Partial<Record<string, { summary: string; related?: string }>>;
  export const previewOnly: boolean;
  export const costGuide: { draft: boolean } | undefined;
  interface PostMetadata {
    language: 'zh' | 'en';
    title: string;
    subtitle?: string;
    topic?: string;
    summary: string;
    original?: string;
    channel?: string;
    sourceName?: string;
    syndication?: string;
    coverage?: 'complete' | 'partial' | 'text';
    dateLabel?: 'original';
    published?: string;
    updated?: string;
    cover?: string;
    coverAlt?: string;
    tool?: 'claude-code-cost';
    related?: string;
    date: string;
    path: string;
    draft: boolean;
    minutes: number;
    citations: string[];
    headings: { id: string; title: string }[];
    jump?: { id: string; title: string };
  }
  export type Post = PostMetadata & (
    | { html: string; load?: never }
    | { html?: never; load: () => Promise<{ default: string }> }
  );
  const posts: Post[];
  export default posts;
}
