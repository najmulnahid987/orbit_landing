import { cn } from '@/lib/utils';

type HeadingTag = 'h1' | 'h2' | 'h3';

export interface SectionHeadingProps {
  title: string;
  description?: string;
  eyebrow?: string;
  align?: 'left' | 'center';
  as?: HeadingTag;
  id?: string;
  className?: string;
}

export function SectionHeading({
  title,
  description,
  eyebrow,
  align = 'left',
  as = 'h2',
  id,
  className,
}: SectionHeadingProps) {
  const Tag = as;
  const isCentered = align === 'center';

  return (
    <div
      className={cn(
        'flex flex-col gap-3',
        isCentered ? 'items-center text-center mx-auto max-w-2xl' : 'items-start max-w-2xl',
        className
      )}
    >
      {eyebrow ? (
        <p className="text-[13px] font-medium text-accent-soft">{eyebrow}</p>
      ) : null}
      <Tag id={id} className="text-text text-balance">
        {title}
      </Tag>
      {description ? (
        <p className="text-[15px] sm:text-base leading-relaxed text-text-muted max-w-[62ch]">
          {description}
        </p>
      ) : null}
    </div>
  );
}
