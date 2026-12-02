import Image from 'next/image';
import Link from 'next/link';
import logo from '../../../public/images/logo/logo.png';
import { cn, localeHref } from '@/lib/utils';

type Props = {
  lng: string;
  /** Light logo + text (dark backgrounds); otherwise rendered dark. */
  inverted?: boolean;
  className?: string;
  onClick?: () => void;
};

export default function Brand({ lng, inverted, className, onClick }: Props) {
  return (
    <Link
      href={localeHref(lng, '/')}
      onClick={onClick}
      className={cn(
        'group flex items-center gap-3 rounded-md focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
        className
      )}
    >
      <Image
        src={logo}
        alt=""
        width={53}
        height={53}
        className={cn('size-13 transition-[filter] duration-300', !inverted && 'brightness-0')}
        priority
      />
      <span
        className={cn(
          'font-serif text-[1.625rem] font-medium tracking-wide transition-colors duration-300 sm:text-[2rem]',
          inverted ? 'text-white' : 'text-foreground'
        )}
      >
        Victor Alaluf
      </span>
    </Link>
  );
}
