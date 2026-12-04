import { useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Button } from '../ui/button';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { cn } from '@/lib/utils';
import { FieldError } from 'react-hook-form';
import { MonthPicker } from '../ui/monthpicker';

interface DatePickerProps {
  label?: string;
  required?: boolean;
  value?: Date;
  onChange?: (date?: Date) => void;
  onBlur?: () => void;
  monthpicker?: boolean;
  placeholder?: string;
  fromDate?: Date;
  toDate?: Date;
  className?: string;
  disabled?: boolean;
  wrapperClassName?: string;
  error?: FieldError;
}

export const DatePicker = ({
  label,
  required = false,
  value,
  onChange,
  onBlur,
  monthpicker = false,
  placeholder = 'Pick a date',
  fromDate,
  toDate,
  className = '',
  disabled = false,
  wrapperClassName = '',
  error,
  ...props
}: DatePickerProps) => {
  const [open, setOpen] = useState(false);
  const selectedDate = value ? new Date(value) : undefined;

  const handleDateChange = (date?: Date) => {
    onChange?.(date);
    setOpen(false); // Close the popover after selection
  };

  return (
    <div className={wrapperClassName}>
      {label && (
        <label className="block text-xs font-medium text-gray-600 mb-1">
          {label}
          {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant={'outline'}
            className={cn(
              'w-full justify-start text-left font-normal',
              error && 'border-red-500',
              disabled && 'cursor-not-allowed opacity-50',
              className
            )}
            onBlur={onBlur}
            {...props}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {selectedDate ? (
              format(selectedDate, 'PPP')
            ) : (
              <span className="text-gray-600">{placeholder}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0">
          {monthpicker ? (
            <MonthPicker
              onMonthSelect={(date: any) => {
                handleDateChange(date);
              }}
              selectedMonth={selectedDate}
            />
          ) : (
            <Calendar
              mode="single"
              fromDate={fromDate}
              toDate={toDate}
              selected={selectedDate}
              onSelect={(date: any) => {
                if (date) handleDateChange(date);
              }}
              initialFocus
              required={required}
              disabled={disabled}
            />
          )}
        </PopoverContent>
      </Popover>
      {error && <p className="mt-1 text-xs text-red-500">{error.message}</p>}
    </div>
  );
};
