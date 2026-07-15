import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders children and handles click', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Generate</Button>);

    const button = screen.getByRole('button', { name: 'Generate' });
    fireEvent.click(button);

    expect(onClick).toHaveBeenCalledOnce();
  });

  it('disables interaction while loading', () => {
    render(<Button isLoading>Generate</Button>);

    expect(screen.getByRole('button')).toBeDisabled();
    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true');
  });
});
