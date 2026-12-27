import { Link, type LinkProps } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { isArticlePath, languagePath } from '../utils/languagePath';

export default function SiteLink({ to, state, ...props }: Omit<LinkProps, 'to'> & { to: string }) {
  const { language } = useLanguage();
  const destination = languagePath(to, language);
  const reader = isArticlePath(destination.split(/[?#]/, 1)[0]);
  return <Link {...props} to={destination} state={reader ? { ...state, readerLanguage: language } : state} />;
}
