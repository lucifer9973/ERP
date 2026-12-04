'use client';

import * as React from 'react';
import {
  Controller,
  ControllerProps,
  FieldPath,
  FieldValues,
  UseFormReturn,
} from 'react-hook-form';
import { Input } from '@/design/components';
import { cn } from '@/design/utils';

export interface FormFieldProps<T extends FieldValues> extends Omit<
  ControllerProps<T>,
  'name' | 'control' | 'render'
> {
  control: UseFormReturn<T>['control'];
  name: FieldPath<T>;
  label?: string;
  hint?: string;
  placeholder?: string;
  type?:
    'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'date' | 'datetime-local' | 'time';
  disabled?: boolean;
  required?: boolean;
  className?: string;
  inputClassName?: string;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  maxLength?: number;
}

export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  placeholder,
  type = 'text',
  disabled = false,
  required = false,
  className,
  inputClassName,
  leadingIcon,
  trailingIcon,
  rules,
  maxLength,
  ...props
}: FormFieldProps<T>) {
  const error = control._formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => (
        <Input
          id={field.name}
          label={label}
          error={error}
          hint={!error ? hint : undefined}
          placeholder={placeholder}
          type={type}
          disabled={disabled}
          required={required}
          value={field.value}
          onChange={field.onChange}
          onBlur={field.onBlur}
          leadingIcon={leadingIcon}
          trailingIcon={trailingIcon}
          className={cn(inputClassName)}
          maxLength={maxLength}
          {...props}
        />
      )}
    />
  );
}

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface FormSelectProps<T extends FieldValues> extends Omit<
  ControllerProps<T>,
  'name' | 'control' | 'render'
> {
  control: UseFormReturn<T>['control'];
  name: FieldPath<T>;
  label?: string;
  hint?: string;
  placeholder?: string;
  options: SelectOption[];
  disabled?: boolean;
  required?: boolean;
  className?: string;
  selectClassName?: string;
}

export function FormSelect<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  placeholder = 'Select...',
  options,
  disabled = false,
  required = false,
  className,
  selectClassName,
  rules,
  ...props
}: FormSelectProps<T>) {
  const error = control._formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => (
        <div className={cn('w-full', className)}>
          {label && (
            <label
              htmlFor={field.name}
              className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
            >
              {label}
              {required && (
                <span className="text-error-500 ml-1" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          )}
          <select
            id={field.name}
            ref={field.ref}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            disabled={disabled}
            required={required}
            className={cn(
              'flex h-10 w-full rounded-md border bg-white px-3 py-2 text-sm font-normal text-neutral-900',
              'placeholder:text-neutral-400',
              'transition-colors duration-100',
              'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-0 focus:border-brand-500',
              'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-neutral-100',
              'dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700 dark:placeholder:text-neutral-500',
              error
                ? 'border-error-500 focus:ring-error-500 focus:border-error-500'
                : 'border-neutral-300 hover:border-neutral-400 dark:border-neutral-600 dark:hover:border-neutral-500',
              selectClassName
            )}
            aria-invalid={error ? 'true' : 'false'}
            {...props}
          >
            <option value="" disabled>
              {placeholder}
            </option>
            {options.map((option) => (
              <option key={option.value} value={option.value} disabled={option.disabled}>
                {option.label}
              </option>
            ))}
          </select>
          {error && (
            <p className="mt-1.5 text-sm text-error-600 dark:text-error-400" role="alert">
              {error}
            </p>
          )}
          {hint && !error && (
            <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">{hint}</p>
          )}
        </div>
      )}
    />
  );
}

export interface FormTextareaProps<T extends FieldValues> extends Omit<
  ControllerProps<T>,
  'name' | 'control' | 'render'
> {
  control: UseFormReturn<T>['control'];
  name: FieldPath<T>;
  label?: string;
  hint?: string;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  textareaClassName?: string;
}

export function FormTextarea<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  placeholder,
  rows = 4,
  disabled = false,
  required = false,
  className,
  textareaClassName,
  rules,
  ...props
}: FormTextareaProps<T>) {
  const error = control._formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => (
        <div className={cn('w-full', className)}>
          {label && (
            <label
              htmlFor={field.name}
              className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1.5"
            >
              {label}
              {required && (
                <span className="text-error-500 ml-1" aria-hidden="true">
                  *
                </span>
              )}
            </label>
          )}
          <textarea
            id={field.name}
            ref={field.ref}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            disabled={disabled}
            required={required}
            rows={rows}
            className={cn(
              'flex w-full rounded-md border bg-white px-3 py-2 text-sm font-normal text-neutral-900',
              'placeholder:text-neutral-400',
              'transition-colors duration-100',
              'focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-0 focus:border-brand-500',
              'disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-neutral-100',
              'dark:bg-neutral-900 dark:text-neutral-100 dark:border-neutral-700 dark:placeholder:text-neutral-500',
              error
                ? 'border-error-500 focus:ring-error-500 focus:border-error-500'
                : 'border-neutral-300 hover:border-neutral-400 dark:border-neutral-600 dark:hover:border-neutral-500',
              textareaClassName
            )}
            aria-invalid={error ? 'true' : 'false'}
            {...props}
          />
          {error && (
            <p className="mt-1.5 text-sm text-error-600 dark:text-error-400" role="alert">
              {error}
            </p>
          )}
          {hint && !error && (
            <p className="mt-1.5 text-sm text-neutral-500 dark:text-neutral-400">{hint}</p>
          )}
        </div>
      )}
    />
  );
}

export interface FormCheckboxProps<T extends FieldValues> extends Omit<
  ControllerProps<T>,
  'name' | 'control' | 'render'
> {
  control: UseFormReturn<T>['control'];
  name: FieldPath<T>;
  label: string;
  hint?: string;
  disabled?: boolean;
  className?: string;
}

export function FormCheckbox<T extends FieldValues>({
  control,
  name,
  label,
  hint,
  disabled = false,
  className,
  rules,
  ...props
}: FormCheckboxProps<T>) {
  const error = control._formState.errors[name]?.message as string | undefined;

  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => (
        <div className={cn('w-full', className)}>
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id={field.name}
              ref={field.ref}
              checked={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              disabled={disabled}
              className={cn(
                'h-4 w-4 rounded border-neutral-300 text-brand-600',
                'focus:ring-2 focus:ring-brand-500 focus:ring-offset-2',
                'disabled:cursor-not-allowed disabled:opacity-50',
                'dark:border-neutral-600 dark:bg-neutral-800'
              )}
              {...props}
            />
            <div className="flex flex-col gap-1">
              <label
                htmlFor={field.name}
                className="text-sm font-medium text-neutral-900 dark:text-neutral-100 cursor-pointer"
              >
                {label}
              </label>
              {hint && <p className="text-sm text-neutral-500 dark:text-neutral-400">{hint}</p>}
              {error && (
                <p className="text-sm text-error-600 dark:text-error-400" role="alert">
                  {error}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    />
  );
}
