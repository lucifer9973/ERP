import { FieldError } from 'react-hook-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SelectInputProps {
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
  name?: string;
  disabled?: boolean;
  loading?: boolean;
  loadingMessage?: string;
  noOptionsMessage?: string;
}

export default function SelectInput({
  label,
  options,
  value,
  onChange,
  onBlur,
  placeholder = 'Select...',
  className = '',
  wrapperClassName = '',
  required = false,
  error,
  name,
  disabled = false,
  loading = false,
  loadingMessage = 'Loading...',
  noOptionsMessage = 'No options available',
  ...props
}: SelectInputProps) {
  return (
    <div className={wrapperClassName}>
      {label && (
        <label className="block text-xs font-medium text-gray-600 mb-1">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}
      <Select
        onValueChange={onChange}
        defaultValue={value}
        name={name}
        disabled={disabled}
        {...props}
      >
        <SelectTrigger
          className={`w-full bg-white text-black ${error ? 'border-red-500' : ''} ${className}`}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {loading ? (
            <SelectItem value="__loading__" disabled>
              {loadingMessage}
            </SelectItem>
          ) : options.length === 0 ? (
            <SelectItem value="__empty__" disabled>
              {noOptionsMessage}
            </SelectItem>
          ) : (
            options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))
          )}
        </SelectContent>
      </Select>
      {error && <p className="mt-1 text-xs text-red-500">{error.message}</p>}
    </div>
  );
}
