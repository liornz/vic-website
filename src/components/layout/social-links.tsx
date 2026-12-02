import { FaFacebookF, FaInstagram } from 'react-icons/fa';
import { cn } from '@/lib/utils';

export const socialLinks = [
  { name: 'Instagram', href: 'https://www.instagram.com/alalufvictor.sinfronteras/', Icon: FaInstagram },
  { name: 'Facebook', href: 'https://www.facebook.com/victor.alaluf', Icon: FaFacebookF },
];

export default function SocialLinks({ className, itemClassName }: { className?: string; itemClassName?: string }) {
  return (
    <ul className={cn('m-0 flex list-none items-center gap-1 p-0', className)}>
      {socialLinks.map(({ name, href, Icon }) => (
        <li key={name}>
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={name}
            className={cn(
              'inline-flex size-10 items-center justify-center rounded-full transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
              itemClassName
            )}
          >
            <Icon className="size-4" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
