import React, { useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import { Badge } from './Badge';
import { ColorSwatch } from './Controls';

export interface ProductCardData {
  id: string | number;
  name: string;
  description?: string;
  price: string;
  originalPrice?: string;
  image: string;
  badge?: string;
  badgeVariant?: 'accent' | 'dark' | 'outline' | 'success';
  tag?: string;
  colors?: string[];
  href?: string;
  onAddToCart?: (id: string | number) => void;
  onClick?: (id: string | number) => void;
  actionLabel?: string;
  isActive?: boolean;
}

const ProductCard: React.FC<ProductCardData> = ({
  id,
  name,
  description,
  price,
  originalPrice,
  image,
  badge,
  badgeVariant = 'accent',
  tag,
  colors = [],
  onAddToCart,
  onClick,
  actionLabel,
  isActive = false,
}) => {
  const [selectedColor, setSelectedColor] = useState(0);

  const uniqueColors = Array.from(new Set(colors.filter(Boolean)));

  return (
    <div
      className={`group flex flex-col bg-surface border rounded-sm overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/60 ${
        isActive ? 'border-accent shadow-red' : 'border-border hover:border-border-2'
      }`}
      onClick={() => onClick?.(id)}
    >
      {/* Image */}
      <div className="relative overflow-hidden aspect-[3/4] bg-surface-2">
        <img
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          src={image}
          alt={name}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {badge && (
          <div className="absolute top-3 left-3">
            <Badge variant={badgeVariant}>{badge}</Badge>
          </div>
        )}
        {tag && (
          <div className="absolute top-3 right-3 font-mono text-[9px] tracking-widest uppercase text-text-muted bg-black/60 backdrop-blur-sm px-2 py-1 rounded-sm border border-border">
            {tag}
          </div>
        )}

        {/* Quick add hover overlay */}
        <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button
            className="w-full py-2.5 bg-accent/90 backdrop-blur-sm text-white font-heading font-bold text-xs tracking-widest uppercase hover:bg-accent transition-colors duration-150 flex items-center justify-center gap-2"
            onClick={(e) => { e.stopPropagation(); onAddToCart?.(id); }}
          >
            <ShoppingCart size={14} />
            Quick Add
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-2 p-4 flex-1">
        <h3 className="font-heading font-bold text-base uppercase tracking-wider text-white leading-tight">{name}</h3>
        {description && (
          <p className="text-xs text-text-muted leading-relaxed line-clamp-2">{description}</p>
        )}
        {uniqueColors.length > 0 && (
          <ColorSwatch
            colors={uniqueColors}
            selected={selectedColor}
            onChange={setSelectedColor}
          />
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between px-4 pb-4 pt-0">
        <div>
          {originalPrice && (
            <div className="font-mono text-xs text-text-dim line-through">{originalPrice}</div>
          )}
          <div className="font-mono font-semibold text-white">{price}</div>
        </div>

        {actionLabel ? (
          <button
            className="font-heading font-bold text-[11px] tracking-widest uppercase px-3 py-1.5 border border-border-2 text-text-secondary hover:border-text-secondary hover:text-white rounded-sm transition-all duration-150"
            onClick={(e) => { e.stopPropagation(); onAddToCart?.(id); }}
          >
            {actionLabel}
          </button>
        ) : (
          <button
            className="flex items-center justify-center w-8 h-8 border border-border-2 rounded-sm text-text-muted hover:border-accent hover:text-accent hover:bg-accent/10 transition-all duration-150"
            aria-label="Add to cart"
            onClick={(e) => { e.stopPropagation(); onAddToCart?.(id); }}
          >
            <ShoppingCart size={15} />
          </button>
        )}
      </div>
    </div>
  );
};

export default ProductCard;
