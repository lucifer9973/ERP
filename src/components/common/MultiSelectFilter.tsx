import * as React from 'react';
import { CirclePlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Separator } from '../ui/separator';

export interface MultiSelectOption {
  value: string;
  label: string;
  count?: number;
}

interface MultiSelectFilterProps {
  options: MultiSelectOption[];
  selectedValues: string[];
  onSelect: (values: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  className?: string;
}

export function MultiSelectFilter({
  options,
  selectedValues = [],
  onSelect,
  placeholder = 'Select options...',
  searchPlaceholder = 'Search...',
  emptyText = 'No options found.',
  className,
}: MultiSelectFilterProps) {
  const [open, setOpen] = React.useState(false);
  const [searchValue, setSearchValue] = React.useState('');

  const handleSelect = (value: string) => {
    const newSelectedValues = selectedValues.includes(value)
      ? selectedValues.filter((v) => v !== value)
      : [...selectedValues, value];
    onSelect(newSelectedValues);
  };

  const handleClear = () => {
    onSelect([]);
  };

  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchValue.toLowerCase())
  );

  return (
    <div className={className}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-fit rounded-lg sm:rounded-xl min-w-16 sm:min-w-20 border-dashed justify-between px-2 sm:px-3 py-1 border-gray-300 text-sm sm:text-base"
          >
            <div className="flex items-center gap-1 sm:gap-2">
              <CirclePlus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="text-muted-foreground whitespace-nowrap truncate max-w-[80px] sm:max-w-none">
                {placeholder}
              </span>
              {selectedValues.length > 0 && (
                <>
                  <Separator orientation="vertical" className="mx-0.5 h-3 sm:h-4" />
                  <span className="whitespace-nowrap text-xs sm:text-sm">
                    {selectedValues.length} selected
                  </span>
                </>
              )}
            </div>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[260px] sm:w-[280px] p-0" align="start">
          <Command>
            <div className="flex items-center border-b px-2 sm:px-3">
              <CommandInput
                placeholder={searchPlaceholder}
                value={searchValue}
                onValueChange={setSearchValue}
                className="text-sm sm:text-base h-9 sm:h-10"
              />
            </div>
            <CommandList>
              <CommandEmpty className="text-sm px-2 py-3">{emptyText}</CommandEmpty>
              <CommandGroup>
                {filteredOptions.map((option) => (
                  <CommandItem
                    key={option.value}
                    value={option.value}
                    onSelect={() => handleSelect(option.value)}
                    className="flex justify-between items-center text-sm sm:text-base px-2 sm:px-3 py-1.5 sm:py-2"
                  >
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <Checkbox
                        checked={selectedValues.includes(option.value)}
                        onCheckedChange={() => handleSelect(option.value)}
                        className="h-4 w-4"
                      />
                      <span className="truncate">{option.label}</span>
                    </div>
                    {option.count !== undefined && (
                      <span className="text-xs sm:text-sm text-muted-foreground">
                        {option.count}
                      </span>
                    )}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
            {selectedValues.length > 0 && (
              <div className="p-1 sm:p-2 border-t">
                <Button
                  variant="ghost"
                  className="w-full justify-center text-xs sm:text-sm h-8 sm:h-9"
                  onClick={handleClear}
                >
                  Clear filters
                </Button>
              </div>
            )}
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
