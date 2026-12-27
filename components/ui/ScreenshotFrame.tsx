import Image from 'next/image';
import { Monitor } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ScreenshotFrameProps {
  src?: string | null;
  alt: string;
  caption?: string;
  aspectRatio?: '16/10' | '16/9' | '4/3';
  emptyTitle?: string;
  emptyDescription?: string;
  priority?: boolean;
  className?: string;
}

const ASPECT_CLASSES: Record<NonNullable<ScreenshotFrameProps['aspectRatio']>, string> = {
  '16/10': 'aspect-[16/10]',
  '16/9': 'aspect-video',
  '4/3': 'aspect-[4/3]',
};

export function ScreenshotFrame({
  src,
  alt,
  caption,
  aspectRatio = '16/10',
  emptyTitle = 'Desktop screenshot pending',
  emptyDescription = 'A verified Orbit application capture will be placed here when provided.',
  priority = false,
  className,
}: ScreenshotFrameProps) {
  return (
    <figure className={cn('w-full', className)}>
      <div className="overflow-hidden rounded-card border border-border bg-surface">
        <div
          className={cn(
            'relative w-full overflow-hidden bg-bg-subtle',
            ASPECT_CLASSES[aspectRatio]
          )}
        >
          {src ? (
            <Image
              src={src}
              alt={alt}
              fill
              priority={priority}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 92vw, 1120px"
              className="object-cover object-top"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div
              className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center"
              role="img"
              aria-label={alt}
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-control border border-border bg-surface text-text-subtle">
                <Monitor className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="max-w-sm space-y-1">
                <p className="text-sm font-medium text-text">{emptyTitle}</p>
                <p className="text-[13px] leading-relaxed text-text-subtle">
                  {emptyDescription}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
      {caption ? (
        <figcaption className="mt-3 text-[13px] text-text-subtle">{caption}</figcaption>
      ) : null}
    </figure>
  );
}
