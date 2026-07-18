import React from 'react';
import { X } from 'lucide-react';
import { Tag } from './Badge';
import { QuantityInput, ColorDot } from './Controls';

export interface CartItemData {
  id: string | number;
  name: string;
  sku?: string;
  team?: string;
  image: string;
  attributes?: Record<string, string>;
  price: string;
  originalPrice?: string;
  isAccentPrice?: boolean;
  quantity: number;
  onQuantityChange?: (id: string | number, qty: number) => void;
  onRemove?: (id: string | number) => void;
}

const CartItem: React.FC<CartItemData> = ({
  id,
  name,
  sku = 'N/A',
  team = 'N/A',
  image,
  attributes = {},
  price,
  originalPrice,
  isAccentPrice = false,
  quantity,
  onQuantityChange,
  onRemove,
}) => (
    <div className="flex gap-4 p-4 bg-surface border border-border rounded-sm relative group hover:border-border-2 transition-colors duration-200">
    {/* Image */}
    <img
      className="w-20 h-20 object-cover rounded-sm shrink-0 bg-surface-2"
      src={image && (image.startsWith('http') || image.startsWith('/')) ? image : image ? `https://egydev-api.egydev.workers.dev/img/${image}` : ''}
      alt={name}
    />

    {/* Body */}
    <div className="flex flex-col flex-1 gap-2 min-w-0">
      <h3 className="font-heading font-bold text-base uppercase tracking-wider text-white leading-tight truncate">{name}</h3>
      <p className="font-mono text-[10px] text-text-muted uppercase tracking-wider">
        SKU: {sku} | TEAM: {team}
      </p>

      {Object.keys(attributes).length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {Object.entries(attributes).map(([key, val]) => (
            <Tag key={key} className="flex items-center gap-1">
              {key.toLowerCase() === 'color' && <ColorDot color={val} size={10} />}
              {key}: {val}
            </Tag>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-auto pt-1">
        <QuantityInput
          value={quantity}
          onChange={(qty) => onQuantityChange?.(id, qty)}
        />

        <div className="text-right">
          {originalPrice && (
            <div className="font-mono text-xs text-text-dim line-through">{originalPrice}</div>
          )}
          <div className={`font-mono font-semibold text-base ${isAccentPrice ? 'text-accent' : 'text-white'}`}>
            {price}
          </div>
        </div>
      </div>
    </div>

    {/* Remove button */}
    <button
      className="absolute top-3 right-3 text-text-muted hover:text-accent transition-colors duration-150 opacity-0 group-hover:opacity-100"
      aria-label="Remove item"
      onClick={() => onRemove?.(id)}
    >
      <X size={16} />
    </button>
  </div>
);

export default CartItem;
