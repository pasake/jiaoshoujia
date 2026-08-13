import React from 'react';
import { cn } from '../../lib/utils';

export interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  size?: 'sm' | 'md';
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  label,
  size = 'md',
}) => {
  return (
    <label
      className={cn(
        'inline-flex items-center gap-2 select-none cursor-pointer',
        disabled && 'cursor-not-allowed opacity-50'
      )}
    >
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={cn(
          'relative inline-flex shrink-0 transition-colors duration-200 ease-in-out rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2',
          size === 'sm' ? 'h-5 w-9' : 'h-6 w-11',
          checked
            ? 'bg-indigo-600 dark:bg-indigo-500'
            : 'bg-slate-300 dark:bg-slate-700'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block rounded-full bg-white shadow-md transform ring-0 transition duration-200 ease-in-out',
            size === 'sm' ? 'h-3.5 w-3.5 translate-y-0.75' : 'h-4.5 w-4.5 translate-y-0.75',
            checked
              ? size === 'sm'
                ? 'translate-x-4.5'
                : 'translate-x-5.5'
              : 'translate-x-0.75'
          )}
        />
      </button>
      {label && <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{label}</span>}
    </label>
  );
};
