import React from 'react';
import { Link } from 'react-router-dom';
import { Users, Tag, Gift, Trophy, ShoppingCart as CartIcon, Layers } from 'lucide-react';
import Button from '../ui/Button';
import { useCart } from '../../context/CartContext';

interface SidebarItem {
  label: string;
  icon?: React.ReactNode;
  href?: string;
  active?: boolean;
}

interface SidebarProps {
  categoryLabel?: string;
  title?: string;
  items?: SidebarItem[];
  categoryItems?: Array<{ label: string; active?: boolean; onClick?: () => void }>;
  secondaryItems?: Array<{ label: string; active?: boolean; onClick?: () => void }>;
  onCartClick?: () => void;
}

const defaultItems: SidebarItem[] = [
  { label: 'Shop By Team',   icon: <Users size={16} />, href: '/shop-by-team' },
  { label: 'Men Gear',       icon: <Tag size={16} />, href: '/men' },
  { label: 'Accessories',    icon: <Gift size={16} />, href: '#' },
  { label: 'Collectibles',   icon: <Trophy size={16} />, href: '#' },
];

const Sidebar: React.FC<SidebarProps> = ({
  categoryLabel = 'Racing Gear',
  title = 'Categories',
  items = defaultItems,
  categoryItems,
  secondaryItems,
  onCartClick,
}) => {
  const { cartCount } = useCart();
  return (
    <aside className="w-full md:w-64 bg-surface border border-border p-6 flex flex-col gap-6 self-start rounded-sm">
      <div>
        <div className="text-[10px] font-heading font-bold text-accent uppercase tracking-widest mb-1">{categoryLabel}</div>
        <div className="font-heading font-bold text-lg text-white uppercase tracking-wider">{title}</div>
      </div>

      <nav className="flex flex-col gap-1.5">
        {items.map((item, idx) => (
          <Link
            to={item.href ?? '#'}
            key={idx}
            className={`flex items-center gap-3 px-3 py-2 text-xs font-heading font-semibold uppercase tracking-wider rounded-sm transition-all duration-150 border-l-2 border-transparent ${
              item.active
                ? 'bg-surface-2 text-white border-l-accent'
                : 'text-text-secondary hover:text-white hover:bg-surface-2/50'
            }`}
          >
            {item.icon}
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Subcategories section */}
      {categoryItems && categoryItems.length > 0 && (
        <div className="border-t border-border pt-4 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 mb-2">
            <Layers size={12} className="text-accent" />
            <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-text-dim">Categories</span>
          </div>
          {categoryItems.map((item, idx) => (
            <button
              key={idx}
              onClick={item.onClick}
              className={`flex items-center gap-3 px-3 py-2 text-xs font-heading font-semibold uppercase tracking-wider rounded-sm transition-all duration-150 border-l-2 text-left w-full ${
                item.active
                  ? 'bg-surface-2 text-white border-l-accent'
                  : 'border-transparent text-text-secondary hover:text-white hover:bg-surface-2/50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* Secondary filter (Men / Women / Unisex) */}
      {secondaryItems && secondaryItems.length > 0 && (
        <div className="border-t border-border pt-4 flex flex-col gap-1.5">
          <div className="flex items-center gap-2 mb-2">
            <Layers size={12} className="text-accent" />
            <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-text-dim">Filter By</span>
          </div>
          {secondaryItems.map((item, idx) => (
            <button
              key={idx}
              onClick={item.onClick}
              className={`flex items-center gap-3 px-3 py-2 text-xs font-heading font-semibold uppercase tracking-wider rounded-sm transition-all duration-150 border-l-2 text-left w-full ${
                item.active
                  ? 'bg-surface-2 text-white border-l-accent'
                  : 'border-transparent text-text-secondary hover:text-white hover:bg-surface-2/50'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <div className="pt-4 border-t border-border mt-auto">
        <Link to="/cart" className="block w-full">
          <Button variant="primary" full leftIcon={<CartIcon size={15} />} onClick={onCartClick}>
            View Cart {cartCount > 0 ? `(${cartCount})` : ''}
          </Button>
        </Link>
      </div>
    </aside>
  );
};

export default Sidebar;
