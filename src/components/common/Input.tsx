import React from 'react';
import { FieldError } from 'react-hook-form';

interface CustomInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  placeholder?: string;
  type?: React.HTMLInputTypeAttribute;
  required?: boolean;
  error?: FieldError;
  className?: string;
  disabled?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, CustomInputProps>(
  (
    {
      label,
      placeholder,
      type = 'text',
      required = false,
      error,
      className = '',
      disabled = false,
      ...props
    },
    ref
  ) => {
    const id = props.id || props.name;
    return (
      <div className={className}>
        {label && (
          <label className="block text-xs font-medium text-gray-600 mb-1" htmlFor={id}>
            {label} {required && <span className="text-red-500">*</span>}
          </label>
        )}
        <input
          id={id}
          type={type}
          placeholder={placeholder}
          className={`w-full text-black border shadow-sm rounded-md p-2 py-1.5 disabled:cursor-not-allowed disabled:opacity-50 hover:bg-accent placeholder:text-gray-500 placeholder:text-sm placeholder:pl-1 ${
            error ? 'border-red-500' : ''
          } `}
          disabled={disabled}
          ref={ref}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-red-500">{error.message}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
