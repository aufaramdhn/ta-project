import type { ElementType, ComponentPropsWithoutRef, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

export type TypographyVariant =
  | 'display'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'body'
  | 'bodyLg'
  | 'bodySm'
  | 'bodyXs'
  | 'label'
  | 'mono';

const variantClasses: Record<TypographyVariant, string> = {
  display: 'text-display font-bold text-base-900 font-[var(--font-heading)]',
  h1: 'text-h1 font-semibold text-base-800 font-[var(--font-heading)]',
  h2: 'text-h2 font-semibold text-base-800 font-[var(--font-heading)]',
  h3: 'text-h3 font-semibold text-base-700 font-[var(--font-heading)]',
  h4: 'text-h4 font-semibold text-base-700 font-[var(--font-heading)]',
  body: 'text-body text-base-700 font-[var(--font-body)]',
  bodyLg: 'text-body-lg text-base-700 font-[var(--font-body)]',
  bodySm: 'text-body-sm text-base-600 font-[var(--font-body)]',
  bodyXs: 'text-body-xs text-base-500 font-[var(--font-body)]',
  label: 'text-label uppercase font-medium text-base-700 font-[var(--font-heading)]',
  mono: 'text-mono font-[var(--font-mono)] text-base-700',
};

const defaultElements: Record<TypographyVariant, ElementType> = {
  display: 'h1',
  h1: 'h2',
  h2: 'h3',
  h3: 'h4',
  h4: 'h5',
  body: 'p',
  bodyLg: 'p',
  bodySm: 'p',
  bodyXs: 'span',
  label: 'span',
  mono: 'span',
};

export interface TypographyProps {
  variant: TypographyVariant;
  as?: ElementType;
  className?: string;
  children: ReactNode;
}

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 3.2 (Type Scale). */
export function Typography({ variant, as, className, children, ...rest }: TypographyProps & ComponentPropsWithoutRef<'p'>) {
  const Component = as ?? defaultElements[variant];
  return (
    <Component className={cn(variantClasses[variant], className)} {...rest}>
      {children}
    </Component>
  );
}
