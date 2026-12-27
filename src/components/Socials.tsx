import { useRef, useState } from 'react';
import WeChatModal from './WeChatModal';
import { SiGithub, SiWechat, SiX, SiXiaohongshu } from 'react-icons/si';
import { FaLinkedin } from 'react-icons/fa6';
import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';

export default function Socials({ extended = false }: { extended?: boolean }) {
  const [wechat, setWechat] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const zh = useLanguage().language === 'zh';
  const links = [
    { href: profile.github, label: 'GitHub', Icon: SiGithub },
    { href: profile.x, label: 'X / @MaxForAI', Icon: SiX },
    { href: profile.rednote, label: zh ? '小红书' : 'RedNote', Icon: SiXiaohongshu },
    ...(extended ? [{ href: profile.linkedin, label: 'LinkedIn', Icon: FaLinkedin }] : []),
  ];

  return (
    <div className="socials">
      {links.map(({ href, label, Icon }) => (
        <a className="icon-button" href={href} key={href} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}>
          <Icon aria-hidden="true" size={Icon === SiXiaohongshu ? 32 : Icon === SiX ? 20 : 23} />
        </a>
      ))}
      <button className="icon-button" ref={trigger} onClick={() => setWechat(true)} aria-haspopup="dialog"
        title={zh ? '微信' : 'WeChat'} aria-label={zh ? '微信联系我' : 'Contact me on WeChat'}>
        <SiWechat size={25} aria-hidden="true" />
      </button>
      {wechat && <WeChatModal onClose={() => {
        setWechat(false);
        trigger.current?.focus({ preventScroll: true });
      }} />}
    </div>
  );
}
