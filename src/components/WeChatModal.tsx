import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { profile } from '../data/profile';
import { assetPath } from '../utils/assetPath';
import CopyButton from './CopyButton';

export default function WeChatModal({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const zh = useLanguage().language === 'zh';

  useEffect(() => {
    const element = dialog.current!;
    element.showModal();
    return () => element.close();
  }, []);

  function close() {
    dialog.current?.close();
    onClose();
  }

  return (
    <dialog ref={dialog} className="wechat" aria-labelledby="wechat-heading"
      onCancel={close} onClick={event => { if (event.currentTarget === event.target) close(); }}>
      <div className="wechat-body">
        <div className="wechat-heading">
          <h2 id="wechat-heading">{zh ? '加我微信' : 'Add me on WeChat'}</h2>
          <button className="icon-button" aria-label={zh ? '关闭' : 'Close'} onClick={close}><X size={21} /></button>
        </div>
        <div className="wechat-code">
          <img src={assetPath('wechat-qr_副本.jpg')} width="1194" height="1575" alt={zh ? '打开微信扫一扫，加 Max 为好友' : 'Scan this code with WeChat to add Max'} />
        </div>
        <p>{profile.wechat}<CopyButton value={profile.wechat} label={zh ? '复制微信号' : 'Copy WeChat ID'} /></p>
      </div>
    </dialog>
  );
}
