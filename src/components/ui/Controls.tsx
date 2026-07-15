import React from 'react';

// ── CSS colour name → hex lookup (covers all common product colours) ──────────
const COLOR_MAP: Record<string, string> = {
  red: '#E8000D', crimson: '#DC143C', scarlet: '#FF2400', maroon: '#800000',
  cardinal: '#C41E3A', ruby: '#9B111E',
  orange: '#FF6600', amber: '#FFBF00', gold: '#FFD700',
  yellow: '#FFD500', lime: '#32CD32',
  green: '#22C55E', emerald: '#50C878', teal: '#009688', mint: '#3EB489',
  forest: '#228B22', olive: '#808000',
  blue: '#3B82F6', navy: '#001F5B', cobalt: '#0047AB', royal: '#4169E1',
  sky: '#87CEEB', cyan: '#00BCD4', powder: '#B0E0E6',
  purple: '#7C3AED', violet: '#8B00FF', lavender: '#967BB6', plum: '#DDA0DD',
  magenta: '#FF00FF', fuchsia: '#FF0090', pink: '#EC4899', rose: '#F43F5E',
  hotpink: '#FF69B4', coral: '#FF6B6B',
  white: '#F5F5F5', cream: '#FFFDD0', ivory: '#FFFFF0', beige: '#F5F5DC',
  offwhite: '#FAF9F6', pearl: '#F0EAD6', snow: '#FFFAFA',
  black: '#1a1a1a', jet: '#343434', charcoal: '#36454F',
  gray: '#6B7280', grey: '#6B7280', silver: '#A8A9AD', slate: '#64748B',
  ash: '#B2BEB5', smoke: '#738276', fog: '#C8D3D0',
  brown: '#92400E', tan: '#D2B48C', khaki: '#C3B091', camel: '#C19A6B',
  chocolate: '#7B3F00', coffee: '#6F4E37', sand: '#C2B280',
};

function resolveColor(raw: string): string {
  const key = raw.toLowerCase().replace(/\s+/g, '');
  if (COLOR_MAP[key]) return COLOR_MAP[key];
  // Try partial match (e.g. "light blue" → "blue")
  for (const [k, v] of Object.entries(COLOR_MAP)) {
    if (key.includes(k)) return v;
  }
  // Fallback: treat as-is (works for hex values like #FF0000)
  return raw;
}

// ─── ColorSwatch ──────────────────────────────────────────────────────────────
interface ColorSwatchProps {
  colors: string[];
  selected?: number;
  onChange?: (idx: number) => void;
  showLabel?: boolean;
}

export const ColorSwatch: React.FC<ColorSwatchProps> = ({
  colors,
  selected = 0,
  onChange,
  showLabel = false,
}) => (
  <div className="flex gap-2 flex-wrap">
    {colors.map((color, idx) => {
      const cssColor = resolveColor(color);
      const isSelected = selected === idx;
      return (
        <div key={idx} className="flex flex-col items-center gap-1">
          <button
            aria-label={`Select color: ${color}`}
            title={color}
            className={`relative w-7 h-7 rounded-full cursor-pointer transition-all duration-150 shrink-0 hover:scale-110 focus:outline-none ${
              isSelected
                ? 'ring-2 ring-offset-2 ring-white ring-offset-bg scale-110'
                : 'ring-1 ring-white/10 hover:ring-white/30'
            }`}
            style={{ backgroundColor: cssColor }}
            onClick={() => onChange?.(idx)}
          >
            {/* Inner gloss shimmer */}
            <span
              className="absolute inset-0 rounded-full"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.35) 0%, transparent 60%)',
                pointerEvents: 'none',
              }}
            />
          </button>
          {showLabel && (
            <span className="font-mono text-[8px] uppercase tracking-wider text-text-dim text-center max-w-[40px] leading-tight">
              {color}
            </span>
          )}
        </div>
      );
    })}
  </div>
);

// ─── SizeSelector ─────────────────────────────────────────────────────────────
interface SizeSelectorProps {
  sizes: string[];
  selected?: string;
  onChange?: (size: string) => void;
  disabledSizes?: string[];
}

export const SizeSelector: React.FC<SizeSelectorProps> = ({
  sizes,
  selected,
  onChange,
  disabledSizes = [],
}) => (
  <div className="flex flex-wrap gap-2">
    {sizes.map((size) => {
      const disabled = disabledSizes.includes(size);
      const isSelected = selected === size;
      return (
        <button
          key={size}
          title={disabled ? `${size} — Out of Stock` : size}
          className={`relative font-heading font-bold text-[13px] tracking-wider uppercase px-4 py-2 border rounded-sm transition-all duration-150 cursor-pointer select-none ${
            isSelected
              ? 'border-accent bg-accent text-white shadow-sm shadow-accent/30'
              : 'border-border-2 bg-surface-2 text-text-secondary hover:border-text-muted hover:text-white'
          } ${disabled ? 'opacity-30 cursor-not-allowed' : ''}`}
          disabled={disabled}
          onClick={() => !disabled && onChange?.(size)}
        >
          {size}
          {/* Out-of-stock strike line */}
          {disabled && (
            <span
              className="absolute inset-0 flex items-center justify-center pointer-events-none"
              aria-hidden
            >
              <span className="w-full h-px bg-current rotate-[20deg] opacity-60 absolute" />
            </span>
          )}
        </button>
      );
    })}
  </div>
);

// ─── ProgressBar ──────────────────────────────────────────────────────────────
interface ProgressBarProps {
  label: string;
  value: number; // 0-100
  displayValue?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  label,
  value,
  displayValue,
}) => (
  <div className="flex flex-col gap-1">
    <div className="flex items-center justify-between">
      <span className="font-mono text-[9px] tracking-widest uppercase text-text-muted">
        {label}
      </span>
      <span className="font-mono text-xs text-text-secondary">
        {displayValue ?? `${value}%`}
      </span>
    </div>
    <div className="h-1 bg-border-2 rounded-sm overflow-hidden">
      <div
        className="h-full bg-accent rounded-sm transition-all duration-1000 ease-out"
        style={{ width: `${value}%` }}
      />
    </div>
  </div>
);

// ─── SpecWidget ───────────────────────────────────────────────────────────────
interface SpecWidgetProps {
  icon?: React.ReactNode;
  label: string;
  value: string | number;
}

export const SpecWidget: React.FC<SpecWidgetProps> = ({ icon, label, value }) => (
  <div className="bg-surface-2 border border-border rounded-sm p-3.5 flex flex-col items-center gap-2 min-w-[100px]">
    {icon && (
      <div className="w-8 h-8 rounded-full border border-border-2 flex items-center justify-center text-text-muted">
        {icon}
      </div>
    )}
    <span className="font-mono text-[9px] tracking-widest uppercase text-text-muted text-center">
      {label}
    </span>
    <span className="font-heading font-black text-2xl tracking-tight text-white text-center">
      {value}
    </span>
  </div>
);

// ─── QuantityInput ────────────────────────────────────────────────────────────
interface QuantityInputProps {
  value: number;
  min?: number;
  max?: number;
  onChange?: (value: number) => void;
}

export const QuantityInput: React.FC<QuantityInputProps> = ({
  value,
  min = 1,
  max = 99,
  onChange,
}) => (
  <div className="inline-flex items-center bg-surface-2 border border-border rounded-sm overflow-hidden h-9">
    <button
      className="w-9 h-full flex items-center justify-center font-mono text-text-secondary hover:text-white hover:bg-surface-3 transition-colors duration-150 border-r border-border"
      onClick={() => onChange?.(Math.max(min, value - 1))}
      aria-label="Decrease quantity"
    >
      −
    </button>
    <div className="w-10 text-center font-mono text-sm font-semibold text-white">
      {String(value).padStart(2, '0')}
    </div>
    <button
      className="w-9 h-full flex items-center justify-center font-mono text-text-secondary hover:text-white hover:bg-surface-3 transition-colors duration-150 border-l border-border"
      onClick={() => onChange?.(Math.min(max, value + 1))}
      aria-label="Increase quantity"
    >
      +
    </button>
  </div>
);

// ─── ColorDot (inline, used in CartItem / OrdersPage) ─────────────────────────
interface ColorDotProps {
  color: string;
  size?: number;
}

export const ColorDot: React.FC<ColorDotProps> = ({ color, size = 12 }) => {
  const cssColor = resolveColor(color);
  return (
    <span
      className="inline-block rounded-full ring-1 ring-white/20 shrink-0"
      style={{
        width: size,
        height: size,
        backgroundColor: cssColor,
        background: `radial-gradient(circle at 35% 35%, rgba(255,255,255,0.35), ${cssColor} 70%)`,
      }}
      title={color}
      aria-label={color}
    />
  );
};
