import Link from 'next/link';
import type { ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const actionLinkVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
  {
    variants: {
      variant: {
        primary:
          'rounded-control border border-transparent bg-accent text-white hover:bg-accent-hover',
        secondary:
          'rounded-control border border-border-strong bg-surface text-text hover:bg-surface-elevated hover:border-border-strong',
        text: 'rounded-sm text-accent-soft hover:text-text underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-9 px-4 text-sm',
        md: 'h-10 px-5 text-sm',
        lg: 'h-11 px-6 text-[15px]',
      },
    },
    compoundVariants: [
      {
        variant: 'text',
        size: ['sm', 'md', 'lg'],
        className: 'h-auto px-0 py-1',
      },
    ],
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

export interface ActionLinkProps extends VariantProps<typeof actionLinkVariants> {
  href: string;
  children: ReactNode;
  className?: string;
  external?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

export function ActionLink({
  href,
  children,
  variant,
  size,
  className,
  external = false,
  onClick,
  ariaLabel,
}: ActionLinkProps) {
  const classes = cn(actionLinkVariants({ variant, size }), className);
  const isHashLink = href.startsWith('#');
  const isExternal = external || /^https?:\/\//.test(href);

  if (isExternal) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={classes}
        onClick={onClick}
        aria-label={ariaLabel}
      >
        {children}
      </a>
    );
  }

  if (isHashLink) {
    return (
      <a href={href} className={classes} onClick={onClick} aria-label={ariaLabel}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} onClick={onClick} aria-label={ariaLabel}>
      {children}
    </Link>
  );
}
