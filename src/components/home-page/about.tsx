import ReactMarkdown from 'react-markdown';
import { useTranslation } from '@/app/i18n';
import { cn } from '@/lib/utils';
import { getAboutData, type CvSection } from '@/utils/data-utils';

interface Props {
  lng: string;
}

function CvTimeline({ section, id }: { section: CvSection; id: string }) {
  return (
    <section aria-labelledby={id}>
      <h3 id={id} className="m-0 font-serif text-2xl font-medium">
        {section.title}
      </h3>
      <ol className="m-0 mt-4 list-none border-t p-0">
        {section.entries.map((entry, i) => {
          // Show each year once per run; repeats stay readable for screen readers.
          const repeat = i > 0 && section.entries[i - 1].year === entry.year;
          return (
            <li
              key={i}
              className={cn(
                'm-0 grid grid-cols-[3.25rem_minmax(0,1fr)] gap-x-4 py-2 text-[0.95rem] leading-relaxed',
                !repeat && 'border-t first:border-t-0'
              )}
            >
              <span className={cn('text-muted-foreground tabular-nums', repeat && 'sr-only')}>{entry.year}</span>
              <span className={cn(repeat && 'col-start-2')}>{entry.text}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

const About: React.FC<Props> = async ({ lng }) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { t } = await useTranslation(lng, 'common');
  const { bio, cv } = getAboutData(lng);

  return (
    <section id="about" aria-labelledby="about-heading" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
      {/* Locale strings are all caps; render as sentence case in the serif face. */}
      <h2
        id="about-heading"
        className="m-0 font-serif text-4xl font-medium lowercase first-letter:uppercase sm:text-5xl"
      >
        {t('about')}
      </h2>

      <div className="mt-10 grid grid-cols-1 gap-16 lg:mt-14 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
        <div className="flex max-w-[68ch] flex-col gap-5 text-lg leading-relaxed text-foreground/85 [&>p:first-child]:text-xl [&>p:first-child]:text-foreground">
          <ReactMarkdown components={{ p: ({ children }) => <p className="m-0">{children}</p> }}>{bio}</ReactMarkdown>
        </div>

        <div className="flex flex-col gap-12">
          {cv.map((section, i) => (
            <CvTimeline key={section.title} id={`cv-${i}`} section={section} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default About;
