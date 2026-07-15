import * as RadixSelect from '@radix-ui/react-select';
import { Check, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  hasError?: boolean;
  disabled?: boolean;
  'aria-label'?: string;
}

/** Per docs/DESIGN_SYSTEM_Dashboard.md section 6.1 (Select / Dropdown). Built on Radix for accessibility. */
export function Select({
  options,
  value,
  onValueChange,
  placeholder = 'Pilih...',
  hasError = false,
  disabled,
  ...ariaProps
}: SelectProps) {
  return (
    <RadixSelect.Root value={value} onValueChange={onValueChange} disabled={disabled}>
      <RadixSelect.Trigger
        className={cn(
          'flex h-10 w-full items-center justify-between rounded-[var(--radius-sm)] border bg-white px-3 text-body text-base-700',
          'focus:outline-none focus:border-accent-500 focus:shadow-[var(--shadow-inner)]',
          'disabled:cursor-not-allowed disabled:opacity-60',
          hasError ? 'border-danger-500 bg-danger-50' : 'border-base-300',
        )}
        aria-invalid={hasError}
        {...ariaProps}
      >
        <RadixSelect.Value placeholder={placeholder} />
        <RadixSelect.Icon>
          <ChevronDown className="h-4 w-4 text-base-400" aria-hidden="true" />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content
          position="popper"
          sideOffset={4}
          className="z-(--z-dropdown) overflow-hidden rounded-[var(--radius-md)] border border-base-200 bg-white shadow-[var(--shadow-md)]"
        >
          <RadixSelect.Viewport className="p-1">
            {options.map((option) => (
              <RadixSelect.Item
                key={option.value}
                value={option.value}
                className={cn(
                  'relative flex h-9 cursor-pointer select-none items-center rounded-[var(--radius-sm)] px-3 pr-8 text-body outline-none',
                  'data-[highlighted]:bg-base-100',
                  'data-[state=checked]:bg-accent-50 data-[state=checked]:text-accent-700',
                )}
              >
                <RadixSelect.ItemText>{option.label}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator className="absolute right-2 inline-flex items-center">
                  <Check className="h-4 w-4" aria-hidden="true" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
