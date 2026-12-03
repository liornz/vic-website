'use client';
import { useEffect, useRef, useTransition, type FormEvent } from 'react';
import { Loader2, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { createT, type Messages } from '@/app/i18n/t';
import { Button } from '@/components/ui/button';
import { contact } from '@/actions/contact';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import SocialLinks from '@/components/layout/social-links';

const EMAIL = 'vicalaluf@gmail.com';

type Props = {
  /** 'contact' namespace strings, loaded on the server. */
  messages: Messages;
};

export default function Contact({ messages }: Props) {
  const t = createT(messages);
  const [pending, startTransition] = useTransition();
  // When the form appeared, for the server's too-fast-to-be-human check.
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  // onSubmit (not <form action>) so fields aren't auto-reset when the server returns an error.
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set('startedAt', String(startedAt.current));
    startTransition(async () => {
      const result = await contact(formData);
      if (result.error) {
        toast.error(t(result.error));
        return;
      }
      form.reset();
      toast.success(t('success'));
    });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-24">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="flex flex-col gap-6">
          <h1 className="m-0 font-serif text-4xl font-medium tracking-tight sm:text-5xl">{t('title')}</h1>
          <p className="m-0 max-w-md text-base leading-relaxed text-muted-foreground">{t('intro')}</p>
          <div className="flex flex-col gap-2">
            <span className="text-xs font-medium tracking-[0.16em] text-muted-foreground uppercase">{t('orEmail')}</span>
            <a
              href={`mailto:${EMAIL}`}
              className="inline-flex w-fit items-center gap-2 rounded-sm text-lg underline-offset-4 transition-colors outline-none hover:text-brand hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <Mail className="size-4 shrink-0" aria-hidden />
              {EMAIL}
            </a>
          </div>
          <SocialLinks className="-ml-2.5" itemClassName="text-muted-foreground hover:bg-muted hover:text-foreground" />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-5 rounded-xl border bg-card p-6 text-card-foreground shadow-sm sm:p-8"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">{t('email')}</Label>
              <Input id="email" name="email" type="email" required autoComplete="email" maxLength={254} />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="name">{t('name')}</Label>
              <Input id="name" name="name" type="text" required minLength={3} maxLength={100} autoComplete="name" />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="message">{t('message')}</Label>
            <Textarea id="message" name="message" required minLength={5} maxLength={5000} rows={6} className="min-h-36" />
          </div>
          {/* Honeypot: hidden from people and screen readers; bots fill it. */}
          <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden opacity-0">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </div>
          <div className="flex justify-end">
            <Button type="submit" size="lg" disabled={pending} aria-busy={pending} className="w-full sm:w-auto sm:min-w-36">
              {pending && <Loader2 className="animate-spin" aria-hidden />}
              {pending ? t('submitting') : t('button')}
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
