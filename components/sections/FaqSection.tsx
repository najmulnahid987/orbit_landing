import { ChevronDown } from 'lucide-react';

interface FaqPlaceholderItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_PLACEHOLDERS: readonly FaqPlaceholderItem[] = [
  {
    id: 'faq-1',
    question: 'Question placeholder',
    answer: 'Answer placeholder',
  },
  {
    id: 'faq-2',
    question: 'Question placeholder',
    answer: 'Answer placeholder',
  },
  {
    id: 'faq-3',
    question: 'Question placeholder',
    answer: 'Answer placeholder',
  },
  {
    id: 'faq-4',
    question: 'Question placeholder',
    answer: 'Answer placeholder',
  },
  {
    id: 'faq-5',
    question: 'Question placeholder',
    answer: 'Answer placeholder',
  },
] as const;

export function FaqSection() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="section-spacing scroll-mt-24 bg-bg"
    >
      <div className="site-container">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="heading-stack items-start lg:col-span-4">
            <p className="inline-flex items-center rounded-button border border-border bg-surface px-3 py-1 text-xs font-medium tracking-[var(--tracking-label)] text-text-subtle">
              Eyebrow placeholder
            </p>
            <h2 id="faq-heading" className="text-text">
              Section heading goes here
            </h2>
            <p className="max-w-[42ch] text-base leading-relaxed text-text-muted">
              Section description goes here
            </p>
          </div>

          <div className="lg:col-span-8">
            <div className="divide-y divide-border rounded-card border border-border bg-surface shadow-subtle">
              {FAQ_PLACEHOLDERS.map((item) => (
                <details key={item.id} className="group">
                  <summary className="flex min-h-[56px] w-full cursor-pointer list-none items-center justify-between gap-4 rounded-sm p-5 text-left text-base font-medium text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-inset sm:p-6 [&::-webkit-details-marker]:hidden">
                    <span>{item.question}</span>
                    <ChevronDown
                      className="h-4 w-4 shrink-0 text-text-subtle transition-transform duration-150 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="max-w-[68ch] px-5 pb-5 text-sm leading-relaxed text-text-muted sm:px-6 sm:pb-6">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
