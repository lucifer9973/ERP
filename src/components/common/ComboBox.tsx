import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useState } from 'react';
import { Button } from '../ui/button';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FieldError } from 'react-hook-form';

interface ComboboxProps {
  label?: string;
  options: { value: string; label: string }[];
  value?: string;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  className?: string;
  wrapperClassName?: string;
  required?: boolean;
  error?: FieldError;
  disabled?: boolean;
  name?: string;
  searchPlaceholder?: string;
  onSearch?: (value: string) => void;
  onLoadMore?: () => void;
  isLoadingMore?: boolean;
  hasMore?: boolean;
}

export function Combobox({
  label,
  options,
  value = '',
  onChange,
  onBlur,
  placeholder = 'Select...',
  className = '',
  wrapperClassName = '',
  required = false,
  error,
  disabled = false,
  searchPlaceholder,
  onSearch,
  onLoadMore,
  isLoadingMore = false,
  hasMore = false,
  ...props
}: ComboboxProps) {
  const [open, setOpen] = useState(false);
  const currentOption = options.find((option) => option.value === value);

  const handleSearch = (value: string) => {
    onSearch?.(value);
  };

  return (
    <div className={wrapperClassName}>
      {label && (
        <label className="block text-xs font-medium text-gray-600 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            disabled={disabled}
            className={cn(
              'w-full justify-between font-normal hover:bg-accent',
              value ? 'text-black' : 'text-gray-600',
              error && 'border-red-500',
              className
            )}
            onBlur={onBlur}
            {...props}
          >
            <span className="truncate max-w-[calc(100%-1.5rem)]">
              {currentOption?.label || placeholder}
            </span>
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0">
          <Command className="max-h-[300px]" shouldFilter={!onSearch}>
            <CommandInput
              placeholder={searchPlaceholder || `Search ${label?.toLowerCase()}...`}
              onValueChange={handleSearch}
            />
            <CommandEmpty>No results found.</CommandEmpty>
            <CommandGroup className="overflow-y-auto max-h-[200px]">
              {options.map((option) => (
                <CommandItem
                  key={option.value}
                  value={option.value}
                  onSelect={() => {
                    onChange?.(option.value);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === option.value ? 'opacity-100' : 'opacity-0'
                    )}
                  />
                  {option.label}
                </CommandItem>
              ))}
              {hasMore && (
                <div className="py-1 flex justify-center">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onLoadMore?.();
                    }}
                    disabled={isLoadingMore}
                    className="w-full"
                  >
                    {isLoadingMore ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      'Load More'
                    )}
                  </Button>
                </div>
              )}
            </CommandGroup>
          </Command>
        </PopoverContent>
      </Popover>
      {error && <p className="mt-1 text-xs text-red-500">{error.message}</p>}
    </div>
  );
}
