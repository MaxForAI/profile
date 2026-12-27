import { ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';
import { entries } from '../data/writing';
import { assetPath } from '../utils/assetPath';
import { SectionTitle } from './Marks';
import Link from './SiteLink';

const hasEssays = entries.some(item => 'channel' in item && item.channel === profile.publication);

export default function About() {
  const zh = useLanguage().language === 'zh';
  const publication = hasEssays
    ? <Link to={'/blog/?source=' + encodeURIComponent(profile.publication)}>{profile.publication}</Link>
    : profile.publication;
  const github = <a href={profile.github} target="_blank" rel="noopener noreferrer">MaxForAI</a>;

  return (
    <section className="wrap block-section about" id="about" aria-labelledby="about-heading">
      <div className="about-copy">
        <div className="section-heading">
          <SectionTitle id="about-heading" zh="关于我" en="About me" />
        </div>
        <p className="about-lead">{zh
          ? <>2023 年，<span>我从奥克兰大学退学，</span><span>去做 AI。</span></>
          : 'In 2023, I dropped out of the University of Auckland to work in AI.'}</p>
        {zh ? (
          <>
            <p><span>那会儿我在奥克兰读会计和商业。</span>我还记得第一次把自己的<span>期末考试题扔给 ChatGPT。</span></p>
            <p>它做对了。</p>
            <p>「我操，完蛋了。」</p>
            <p><span>我当时真觉得，</span><span>人类好像已经不需要我来上学了。</span></p>
            <p><span>那年十月，我决定不读了。</span><span>暑假过完，我没再回去上课。</span></p>
            <p><span>我跑去研究那些做 AI 的人。</span><span>研究着研究着，自己也成了其中一个。</span></p>
          </>
        ) : (
          <>
            <p>I was studying accounting and business in Auckland. I still remember the first time I gave ChatGPT a question from one of my finals.</p>
            <p>It got it right.</p>
            <p>“Oh shit. I’m screwed.”</p>
            <p>I genuinely thought humanity didn’t need me to go to university anymore.</p>
            <p>That October, I decided to leave. When summer break ended in New Zealand, I didn’t go back.</p>
            <p>I started studying the people building AI tools. Somewhere along the way, I became one of them.</p>
          </>
        )}
        <p className="about-links">
          <span>{zh ? '作品' : 'Work'} <Link to="/work/micarun/">MicaRun</Link></span>
          <span>GitHub {github}</span>
          <span>{zh ? '公众号' : 'WeChat'} {publication}</span>
        </p>
        <details>
          <summary>{zh ? '更多经历与增长案例' : 'More about my work'}<ChevronDown aria-hidden="true" size={17} /></summary>
          <p>{zh
            ? '我在奇绩创坛研究过 AI 创业公司，在 Founder Park 做过社区，在 Sapient 和 Bonjour 做过运营，曾任一家 AI 教育公司的 COO 和 ListenHub 的 CMO。'
            : 'I researched AI startups at MiraclePlus, worked on community at Founder Park and held operations roles at Sapient and Bonjour. I was COO of an AI education startup and CMO of ListenHub.'}</p>
          <p>{zh ? (
            <>我参与组织了青年黑客松 <Link to="/project-one/">AdventureX</Link>，和朋友一起创办了 HackathonWeekly。我还做了 <Link to="/work/tokenless/">Tokenless</Link>，和 LobeHub 团队一起整理了 <Link to="/#awesome-rsi">Awesome RSI</Link>，也参与了 <Link to="/#ibench">iBench</Link>，评测编程智能体能否发现并修复软件里的交互问题。</>
          ) : (
            <>I helped organize the youth hackathon <Link to="/project-one/">AdventureX</Link> and co-founded HackathonWeekly with friends. I also built <Link to="/work/tokenless/">Tokenless</Link>, curated <Link to="/#awesome-rsi">Awesome RSI</Link> with the LobeHub team and contributed to <Link to="/#ibench">iBench</Link>, which tests whether coding agents can find and fix usability problems.</>
          )}</p>
          <p>{zh
            ? '我曾用 2 万美元预算做一次海外冷启动，拿到约 30 万次曝光，首日转化 5,000 名用户。在另一个项目里，我和团队把用户从几万做到几十万，年经常性收入从数万美元增长到数百万美元。'
            : 'For one international launch, I worked with a $20,000 budget and reached about 300,000 impressions and 5,000 first-day signups. On another project, our team grew from tens to hundreds of thousands of users and from five to seven figures in annual recurring revenue in US dollars.'}</p>
        </details>
      </div>
      <figure className="portrait">
        <img src={assetPath('images/profile.webp')} loading="lazy" decoding="async" width="800" height="800" alt={zh ? 'Max Liu 在台上演讲' : 'Max Liu speaking on stage'} />
      </figure>
    </section>
  );
}
