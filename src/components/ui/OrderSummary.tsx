import React, { useState } from 'react';
import { CreditCard, Wallet, ChevronRight, Smartphone } from 'lucide-react';
import Button from './Button';

interface SummaryRow {
  label: string;
  value: string;
  isFree?: boolean;
  isAccent?: boolean;
}

interface ShopLink {
  label: string;
  href?: string;
}

interface OrderSummaryProps {
  title?: string;
  rows: SummaryRow[];
  total: string;
  totalLabel?: string;
  checkoutLabel?: string;
  onCheckout?: () => void;
  shopLinks?: ShopLink[];
}

const OrderSummary: React.FC<OrderSummaryProps> = ({
  title = 'Technical Summary',
  rows,
  total,
  totalLabel = 'Total Load',
  checkoutLabel = 'Proceed to Checkout',
  onCheckout,
  shopLinks = [],
}) => {
  const [promoCode, setPromoCode] = useState('');

  return (
    <div className="bg-surface border border-border rounded-sm p-6 flex flex-col gap-5 sticky top-24">
      {/* Title */}
      <div className="flex items-center justify-between font-heading font-bold text-sm tracking-widest uppercase text-white">
        {title}
        <span className="w-5 h-5 flex items-center justify-center border border-border-2 rounded-sm text-text-muted text-xs font-mono">✕</span>
      </div>

      {/* Divider */}
      <div className="h-px bg-border" />

      {/* Line items */}
      <div className="flex flex-col gap-3">
        {rows.map((row, i) => (
          <div className="flex items-center justify-between" key={i}>
            <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">{row.label}</span>
            <span className={`font-mono text-sm font-semibold ${
              row.isFree ? 'text-emerald-400' : row.isAccent ? 'text-accent' : 'text-text-secondary'
            }`}>
              {row.isFree ? 'FREE' : row.value}
            </span>
          </div>
        ))}
      </div>

      {/* Divider */}
      <div className="h-px bg-border" />

      {/* Total */}
      <div className="flex items-center justify-between">
        <span className="font-heading font-bold text-sm uppercase tracking-wider text-text-secondary">{totalLabel}</span>
        <span className="font-heading font-black text-2xl tracking-wider text-white">{total}</span>
      </div>

      {/* Promo code */}
      <div className="flex flex-col gap-1.5">
        <div className="font-mono text-[10px] uppercase tracking-widest text-text-dim">Promo / Team Code</div>
        <div className="flex overflow-hidden border border-border rounded-sm focus-within:border-border-2 transition-colors duration-150">
          <input
            className="flex-1 px-3 py-2 bg-surface-2 text-text-secondary text-xs font-mono placeholder:text-text-dim"
            placeholder="Enter Code"
            value={promoCode}
            onChange={(e) => setPromoCode(e.target.value)}
          />
          <button className="px-4 bg-surface-3 text-text-secondary font-heading font-bold text-xs uppercase tracking-wider hover:bg-border hover:text-white transition-colors duration-150 border-l border-border">
            Apply
          </button>
        </div>
      </div>

      {/* CTA */}
      <Button variant="primary" full rightIcon={<ChevronRight size={16} />} onClick={onCheckout}>
        {checkoutLabel}
      </Button>

      {/* Payment icons */}
      <div className="flex items-center justify-center gap-2 pt-1">
        {[CreditCard, Wallet, Smartphone].map((Icon, i) => (
          <div key={i} className="flex items-center justify-center w-9 h-6 bg-surface-2 border border-border rounded-sm text-text-muted">
            <Icon size={14} />
          </div>
        ))}
        <span className="font-mono text-[9px] text-text-dim uppercase tracking-wider ml-1">Secured by Paymob</span>
      </div>

      {/* Shop links */}
      {shopLinks.length > 0 && (
        <div className="flex flex-col gap-1 pt-2 border-t border-border">
          {shopLinks.map((link, i) => (
            <a
              className="flex items-center justify-between font-heading font-semibold text-xs uppercase tracking-wider text-text-muted hover:text-accent transition-colors duration-150 py-1.5"
              href={link.href ?? '#'}
              key={i}
            >
              {link.label}
              <ChevronRight size={14} />
            </a>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderSummary;
