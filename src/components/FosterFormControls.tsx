import type { ReactNode } from 'react';

const inputCls =
  'w-full px-3.5 py-2.5 border border-[#cfc8bf] rounded-[6px] text-[14px] text-[#1a1a1a] bg-white focus:outline-none focus:ring-2 focus:ring-[#5a2d54]/40 focus:border-[#5a2d54]';

export function StepCard({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <div className="bg-white rounded-[14px] border border-[#e5dfd7] p-5 sm:p-8 shadow-sm space-y-6">
      <div className="border-b border-[#ece6df] pb-4">
        <h2 className="font-display font-bold text-[22px] sm:text-[26px] text-[#5a2d54]">
          {title}
        </h2>
        {description && <p className="text-[14px] text-[#555555] mt-1">{description}</p>}
      </div>
      {children}
    </div>
  );
}

export function TextField({
  id,
  label,
  value,
  onChange,
  required,
  type = 'text',
  placeholder,
  help,
  maxLength,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  type?: string;
  placeholder?: string;
  help?: string;
  maxLength?: number;
  autoComplete?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13.5px] font-display font-semibold text-[#1a1a1a] mb-1.5">
        {label} {required && <span className="text-[#b42318]">*</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        maxLength={maxLength}
        autoComplete={autoComplete}
        className={inputCls}
      />
      {help && <p className="text-[12px] text-[#555555] mt-1 leading-snug">{help}</p>}
    </div>
  );
}

export function TextAreaField({
  id,
  label,
  value,
  onChange,
  required,
  rows = 3,
  placeholder,
  help,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  rows?: number;
  placeholder?: string;
  help?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[13.5px] font-display font-semibold text-[#1a1a1a] mb-1.5">
        {label} {required && <span className="text-[#b42318]">*</span>}
      </label>
      <textarea
        id={id}
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={inputCls}
      />
      {help && <p className="text-[12px] text-[#555555] mt-1 leading-snug">{help}</p>}
    </div>
  );
}

export function RadioGroupField({
  name,
  legend,
  options,
  value,
  onChange,
  required,
  allowOther,
  otherValue,
  onOtherChange,
  inline,
  help,
}: {
  name: string;
  legend: string;
  options: readonly string[];
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  allowOther?: boolean;
  otherValue?: string;
  onOtherChange?: (v: string) => void;
  inline?: boolean;
  help?: string;
}) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-[13.5px] font-display font-semibold text-[#1a1a1a]">
        {legend} {required && <span className="text-[#b42318]">*</span>}
      </legend>
      {help && <p className="text-[12px] text-[#555555]">{help}</p>}
      <div className={inline ? 'flex flex-wrap gap-3' : 'grid grid-cols-1 sm:grid-cols-2 gap-2'}>
        {options.map((opt) => {
          const active = value === opt;
          return (
            <label
              key={opt}
              className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-[8px] border text-[13.5px] cursor-pointer transition-colors ${
                active
                  ? 'border-[#5a2d54] bg-[#f3edf2] text-[#1a1a1a] font-medium'
                  : 'border-[#ddd6cd] bg-white text-[#333333] hover:border-[#5a2d54]/50'
              }`}
            >
              <input
                type="radio"
                name={name}
                checked={active}
                onChange={() => onChange(opt)}
                className="mt-0.5 accent-[#5a2d54] shrink-0"
              />
              <span>{opt}</span>
            </label>
          );
        })}
        {allowOther && onOtherChange && (
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-[8px] border text-[13.5px] ${
              otherValue?.trim() ? 'border-[#5a2d54] bg-[#f3edf2]' : 'border-[#ddd6cd] bg-white'
            }`}
          >
            <span className="text-[#555555] shrink-0">Other:</span>
            <input
              type="text"
              aria-label={`${legend} — Other`}
              value={otherValue ?? ''}
              onChange={(e) => {
                onOtherChange(e.target.value);
                if (e.target.value.trim()) onChange('');
              }}
              placeholder="Specify..."
              className="flex-1 min-w-0 bg-transparent outline-none text-[13.5px] py-1"
            />
          </div>
        )}
      </div>
    </fieldset>
  );
}

export function CheckboxGroupField({
  legend,
  options,
  values,
  onChange,
  required,
  allowOther,
  otherValue,
  onOtherChange,
  columns = 2,
  help,
}: {
  legend: string;
  options: readonly string[];
  values: string[];
  onChange: (next: string[]) => void;
  required?: boolean;
  allowOther?: boolean;
  otherValue?: string;
  onOtherChange?: (v: string) => void;
  columns?: 1 | 2 | 3;
  help?: string;
}) {
  function toggle(opt: string) {
    if (values.includes(opt)) {
      onChange(values.filter((v) => v !== opt));
    } else {
      onChange([...values, opt]);
    }
  }

  const gridCls =
    columns === 1
      ? 'grid grid-cols-1 gap-2'
      : columns === 3
      ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2'
      : 'grid grid-cols-1 sm:grid-cols-2 gap-2';

  return (
    <fieldset className="space-y-2">
      <legend className="text-[13.5px] font-display font-semibold text-[#1a1a1a]">
        {legend} {required && <span className="text-[#b42318]">*</span>}
      </legend>
      {help && <p className="text-[12px] text-[#555555]">{help}</p>}
      <div className={gridCls}>
        {options.map((opt) => {
          const active = values.includes(opt);
          return (
            <label
              key={opt}
              className={`flex items-start gap-2.5 px-3.5 py-2.5 rounded-[8px] border text-[13.5px] cursor-pointer transition-colors ${
                active
                  ? 'border-[#5a2d54] bg-[#f3edf2] text-[#1a1a1a] font-medium'
                  : 'border-[#ddd6cd] bg-white text-[#333333] hover:border-[#5a2d54]/50'
              }`}
            >
              <input
                type="checkbox"
                checked={active}
                onChange={() => toggle(opt)}
                className="mt-0.5 accent-[#5a2d54] shrink-0"
              />
              <span>{opt}</span>
            </label>
          );
        })}
        {allowOther && onOtherChange && (
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-[8px] border text-[13.5px] ${
              otherValue?.trim() ? 'border-[#5a2d54] bg-[#f3edf2]' : 'border-[#ddd6cd] bg-white'
            }`}
          >
            <span className="text-[#555555] shrink-0">Other:</span>
            <input
              type="text"
              aria-label={`${legend} — Other`}
              value={otherValue ?? ''}
              onChange={(e) => onOtherChange(e.target.value)}
              placeholder="Specify..."
              className="flex-1 min-w-0 bg-transparent outline-none text-[13.5px] py-1"
            />
          </div>
        )}
      </div>
    </fieldset>
  );
}
