import React, { useEffect, useState, useCallback } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  Package,
  CheckCircle,
  XCircle,
  Clock,
  Truck,
  RotateCw,
  Loader2,
  ShoppingBag,
  ChevronRight,
  ArrowRight,
  Trash2,
  AlertTriangle,
  RefreshCcw,
  X,
  MapPin,
  CreditCard,
  Hash,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { api, Order } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { ColorDot } from '../components/ui/Controls';

// ─── Status config ─────────────────────────────────────────────────────────────
const ORDER_STATUS: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  pending:   { label: 'Pending',   color: 'text-yellow-400',  bg: 'bg-yellow-400/10 border-yellow-400/30',  icon: <Clock size={14} /> },
  paid:      { label: 'Paid',      color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30', icon: <CheckCircle size={14} /> },
  shipped:   { label: 'Shipped',   color: 'text-sky-400',     bg: 'bg-sky-400/10 border-sky-400/30',        icon: <Truck size={14} /> },
  delivered: { label: 'Delivered', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30', icon: <CheckCircle size={14} /> },
  cancelled: { label: 'Cancelled', color: 'text-text-dim',    bg: 'bg-surface-2 border-border',             icon: <XCircle size={14} /> },
  failed:    { label: 'Failed',    color: 'text-accent',      bg: 'bg-accent/10 border-accent/30',           icon: <XCircle size={14} /> },
};

const PAYMENT_STATUS: Record<string, { label: string; color: string }> = {
  paid:                 { label: 'Payment Confirmed', color: 'text-emerald-400' },
  pending:              { label: 'Awaiting Payment',  color: 'text-yellow-400'  },
  failed:               { label: 'Payment Failed',    color: 'text-accent'      },
  no_payment_initiated: { label: 'Not Initiated',     color: 'text-text-dim'    },
  awaiting_verification:{ label: 'Awaiting Manual Verification', color: 'text-sky-400' },
  cash_on_delivery:     { label: 'Cash on Delivery',  color: 'text-text-secondary' },
};

function getStatus(key: string) {
  return ORDER_STATUS[key] ?? { label: key, color: 'text-text-secondary', bg: 'bg-surface-2 border-border', icon: <Package size={14} /> };
}

// ─── Confirm Cancel Modal ───────────────────────────────────────────────────────
interface ConfirmModalProps {
  order: Order;
  onConfirm: () => void;
  onClose: () => void;
  loading: boolean;
}

const ConfirmCancelModal: React.FC<ConfirmModalProps> = ({ order, onConfirm, onClose, loading }) => {
  const willRefund = order.paymentMethod === 'visa' && order.status === 'paid';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className="relative glass-panel border border-border rounded-sm max-w-md w-full p-6 flex flex-col gap-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Icon + title */}
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-sm bg-accent/10 border border-accent/30 flex items-center justify-center shrink-0">
            <AlertTriangle size={20} className="text-accent" />
          </div>
          <div>
            <h2 className="font-heading font-black text-lg uppercase tracking-wide text-white">
              Cancel Order?
            </h2>
            <p className="font-mono text-[11px] text-text-dim mt-0.5 break-all">
              #{order._id}
            </p>
          </div>
        </div>

        {/* Info */}
        <div className="flex flex-col gap-2">
          <p className="font-mono text-[12px] text-text-secondary">
            This action cannot be undone. Your order will be permanently cancelled.
          </p>

          {willRefund && (
            <div className="flex items-start gap-2.5 p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-sm">
              <RefreshCcw size={13} className="text-emerald-400 mt-0.5 shrink-0" />
              <p className="font-mono text-[11px] text-emerald-300">
                Since you paid with Visa/Card, a <strong>full refund</strong> will be automatically initiated.
                It may take a few business days to reflect in your account.
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={onConfirm}
            disabled={loading}
            id="confirm-cancel-order-btn"
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-accent hover:bg-accent-hover text-white font-heading font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all duration-200 disabled:opacity-50"
          >
            {loading ? (
              <><Loader2 size={13} className="animate-spin" /> Cancelling…</>
            ) : (
              <><Trash2 size={13} /> Yes, Cancel Order</>
            )}
          </button>
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-border text-text-muted hover:text-white hover:border-white font-heading font-bold text-[11px] uppercase tracking-widest rounded-sm transition-colors disabled:opacity-50"
          >
            Keep Order
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Single order card ──────────────────────────────────────────────────────────
interface OrderCardProps {
  order: Order;
  highlight: boolean;
  highlightStatus: string | null;
  onCancelled: (orderId: string) => void;
}

const OrderCard: React.FC<OrderCardProps> = ({ order, highlight, highlightStatus, onCancelled }) => {
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState('');
  const [payStatus, setPayStatus] = useState<string>('');
  const [payStatusLoading, setPayStatusLoading] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelMsg, setCancelMsg] = useState('');
  const [cancelError, setCancelError] = useState('');

  const cfg = getStatus(order.status);
  const canRetry = order.status === 'pending' || order.status === 'cancelled';
  const canCancel = !['shipped', 'delivered', 'cancelled'].includes(order.status);

  // Fetch payment status for this order
  useEffect(() => {
    const method = order.paymentMethod || 'visa';
    if (method !== 'visa') {
      setPayStatus(method === 'instapay' ? 'awaiting_verification' : 'cash_on_delivery');
      return;
    }
    // Aligning with guide copy: order.status === 'paid' indicates successful payment
    if (order.status === 'paid' || order.status === 'shipped' || order.status === 'delivered') {
      setPayStatus('paid');
      return;
    }
    let cancelled = false;
    const load = async () => {
      setPayStatusLoading(true);
      try {
        const res = await api.payment.getPaymentStatus(order._id);
        if (!cancelled) setPayStatus(res.paymentStatus);
      } catch {
        if (!cancelled) setPayStatus('no_payment_initiated');
      } finally {
        if (!cancelled) setPayStatusLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [order._id, order.paymentMethod, order.status]);

  const handleRetry = async () => {
    setRetrying(true);
    setRetryError('');
    try {
      const res = await api.payment.retryPayment(order._id);
      window.location.href = res.checkoutUrl;
    } catch (err: any) {
      setRetryError(err.message || 'Retry failed');
      setRetrying(false);
    }
  };

  const handleCancelConfirm = async () => {
    setCancelling(true);
    setCancelError('');
    try {
      const res = await api.orders.cancelOrder(order._id);
      setCancelMsg(res.message);
      setShowCancelModal(false);
      onCancelled(order._id);
    } catch (err: any) {
      setCancelError(err.message || 'Cancellation failed. Please try again.');
      setCancelling(false);
    }
  };

  const payCfg = PAYMENT_STATUS[payStatus] ?? { label: payStatus, color: 'text-text-dim' };
  const orderDate = new Date(order.createdAt).toLocaleDateString('en-EG', {
    year: 'numeric', month: 'short', day: 'numeric',
  });

  return (
    <>
      {showCancelModal && (
        <ConfirmCancelModal
          order={order}
          onConfirm={handleCancelConfirm}
          onClose={() => !cancelling && setShowCancelModal(false)}
          loading={cancelling}
        />
      )}

      {/* ── Order Details Bottom Drawer ─────────────────────────────── */}
      {showDetails && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/80 z-50 backdrop-blur-sm"
            onClick={() => setShowDetails(false)}
          />
          {/* Drawer */}
          <div className="fixed bottom-0 left-0 right-0 z-[60] max-w-2xl mx-auto bg-[#0d0d0f] border-t border-border rounded-t-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border/60 shrink-0">
              <div className="flex items-center gap-3">
                <span className="w-3 h-0.5 bg-accent" />
                <span className="font-heading font-black text-lg uppercase tracking-tight text-white">Order Details</span>
              </div>
              <button
                onClick={() => setShowDetails(false)}
                className="text-text-muted hover:text-white transition-colors cursor-pointer p-1"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="overflow-y-auto flex-1 px-6 py-5 flex flex-col gap-6">

              {/* Meta info */}
              <div className="flex flex-col gap-2.5 p-4 bg-surface/60 border border-border/40 rounded-sm">
                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <Hash size={12} className="text-text-dim" />
                  <span className="text-text-dim uppercase tracking-widest">Order ID</span>
                  <span className="text-text-secondary break-all ml-auto">{order._id}</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <CreditCard size={12} className="text-text-dim" />
                  <span className="text-text-dim uppercase tracking-widest">Payment</span>
                  <span className="text-text-secondary ml-auto">
                    {order.paymentMethod === 'visa' && 'Visa / Card'}
                    {order.paymentMethod === 'instapay' && 'Instapay'}
                    {order.paymentMethod === 'cash_on_delivery' && 'Cash on Delivery'}
                    {!order.paymentMethod && 'Visa / Card'}
                  </span>
                </div>
                {order.shippingAddress && (
                  <div className="flex items-start gap-2 text-[11px] font-mono">
                    <MapPin size={12} className="text-text-dim mt-0.5 shrink-0" />
                    <span className="text-text-dim uppercase tracking-widest">Ship To</span>
                    <span className="text-text-secondary ml-auto text-right">
                      {[order.shippingAddress.address, order.shippingAddress.city, order.shippingAddress.country].filter(Boolean).join(', ')}
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2 text-[11px] font-mono">
                  <Truck size={12} className="text-text-dim" />
                  <span className="text-text-dim uppercase tracking-widest">Status</span>
                  <span className={`ml-auto ${cfg.color} uppercase tracking-wider`}>{cfg.label}</span>
                </div>
              </div>

              {/* Items */}
              <div className="flex flex-col gap-1">
                <span className="font-heading font-bold text-xs uppercase tracking-wider text-text-muted mb-2">Items ({order.items.length})</span>
                <div className="flex flex-col divide-y divide-border/40">
                  {order.items.map((item, i) => {
                    const img = item.product?.images?.[0];
                    const imgUrl = img && (img.startsWith('http') || img.startsWith('/')) ? img : img ? `/img/${img}` : null;
                    const itemPrice = (item as any).price ?? item.product?.price;
                    return (
                      <div key={i} className="flex items-start gap-4 py-4">
                        {/* Product Image */}
                        <div className="w-20 h-24 bg-surface-2 border border-border rounded-sm overflow-hidden shrink-0">
                          {imgUrl ? (
                            <img src={imgUrl} alt={item.product?.productName} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Package size={24} className="text-text-dim" />
                            </div>
                          )}
                        </div>

                        {/* Details */}
                        <div className="flex-1 flex flex-col gap-1.5 min-w-0">
                          <span className="font-heading font-bold text-sm uppercase tracking-wide text-white truncate">
                            {item.product?.productName ?? 'Product'}
                          </span>

                          {/* Size */}
                          {item.variant?.size && (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[9px] uppercase tracking-widest text-text-dim">Size</span>
                              <span className="font-heading font-bold text-xs px-2 py-0.5 border border-border-2 rounded-sm text-white">{item.variant.size}</span>
                            </div>
                          )}

                          {/* Color */}
                          {item.variant?.color && (
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono text-[9px] uppercase tracking-widest text-text-dim">Color</span>
                              <ColorDot color={item.variant.color} size={14} />
                              <span className="font-mono text-[10px] text-text-secondary capitalize">{item.variant.color}</span>
                            </div>
                          )}

                          {/* Qty + Price */}
                          <div className="flex items-center justify-between mt-1">
                            <span className="font-mono text-[10px] text-text-dim">Qty: <span className="text-text-secondary">{item.quantity}</span></span>
                            {itemPrice !== undefined && (
                              <span className="font-mono font-semibold text-sm text-white">
                                ${(Number(itemPrice) * item.quantity).toFixed(2)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order total */}
              {(order.totalAmount !== undefined || order.shippingFee !== undefined) && (
                <div className="flex flex-col gap-2 p-4 bg-surface/60 border border-border/40 rounded-sm">
                  {order.shippingFee !== undefined && (
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-text-dim uppercase tracking-wider">Shipping</span>
                      <span className="text-text-secondary">${Number(order.shippingFee).toFixed(2)}</span>
                    </div>
                  )}
                  {order.tax !== undefined && (
                    <div className="flex justify-between font-mono text-[11px]">
                      <span className="text-text-dim uppercase tracking-wider">Tax</span>
                      <span className="text-text-secondary">${Number(order.tax).toFixed(2)}</span>
                    </div>
                  )}
                  {order.totalAmount !== undefined && (
                    <div className="flex justify-between pt-2 border-t border-border/40">
                      <span className="font-heading font-black text-sm uppercase tracking-wider text-white">Total</span>
                      <span className="font-mono font-bold text-lg text-white">${Number(order.totalAmount).toFixed(2)}</span>
                    </div>
                  )}
                </div>
              )}

            </div>  {/* end drawer body */}
          </div>  {/* end drawer */}
        </>
      )}

      <div
        className={`glass-panel rounded-sm border transition-all duration-300 cursor-pointer hover:border-border-2 select-none ${
          highlight
            ? highlightStatus === 'success'
              ? 'border-emerald-500/50 shadow-lg shadow-emerald-500/10'
              : 'border-accent/50 shadow-lg shadow-accent/10'
            : 'border-border'
        }`}
        onClick={() => setShowDetails(true)}
      >
        {/* Header row */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-border">
          <div className="flex items-center gap-3">
            {/* Status badge */}
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border text-[11px] font-mono uppercase tracking-wider ${cfg.bg} ${cfg.color}`}>
              {cfg.icon}
              {cfg.label}
            </span>
            {/* Payment status */}
            {payStatusLoading ? (
              <span className="font-mono text-[10px] text-text-dim animate-pulse">checking payment…</span>
            ) : payStatus ? (
              <span className={`font-mono text-[10px] uppercase tracking-wider ${payCfg.color}`}>
                {payCfg.label}
              </span>
            ) : null}
          </div>
          <div className="flex items-center gap-4" onClick={(e) => e.stopPropagation()}>
            <span className="font-mono text-[10px] uppercase tracking-widest text-text-dim">{orderDate}</span>
            <ChevronRight size={14} className="text-text-dim" />
            {canCancel && (
              <button
                onClick={(e) => { e.stopPropagation(); setCancelError(''); setCancelMsg(''); setShowCancelModal(true); }}
                title="Cancel order"
                className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-text-dim hover:text-accent transition-colors duration-150"
              >
                <Trash2 size={11} />
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Body */}
        <div className="px-5 py-4 flex flex-col gap-3" onClick={(e) => e.stopPropagation()}>
          {/* Order ID */}
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-text-dim w-16">ID</span>
            <span className="font-mono text-[11px] text-text-secondary break-all">{order._id}</span>
          </div>

          {/* Payment details */}
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-widest text-text-dim w-16">Payment</span>
            <span className="font-mono text-[11px] text-text-secondary">
              {order.paymentMethod === 'visa' && 'Visa / Card'}
              {order.paymentMethod === 'instapay' && 'Instapay'}
              {order.paymentMethod === 'cash_on_delivery' && 'Cash on Delivery'}
              {!order.paymentMethod && 'Visa / Card (Default)'}
            </span>
          </div>

          {/* Items */}
          <div className="flex flex-col gap-1.5">
            {order.items.slice(0, 3).map((item, i) => (
              <div key={i} className="flex flex-col gap-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-heading font-bold text-xs text-white truncate max-w-[60%]">
                    {item.product?.productName ?? 'Product'}
                  </span>
                  <span className="font-mono text-[11px] text-text-muted">× {item.quantity}</span>
                </div>
                {(item.variant?.size || item.variant?.color) && (
                  <div className="font-mono text-[9px] text-text-dim uppercase tracking-wider">
                    {[item.variant?.size && `Size: ${item.variant.size}`, item.variant?.color && `Color: ${item.variant.color}`].filter(Boolean).join(' | ')}
                  </div>
                )}
              </div>
            ))}
            {order.items.length > 3 && (
              <span className="font-mono text-[10px] text-text-dim">+{order.items.length - 3} more items</span>
            )}
          </div>

          {/* Cancel success message */}
          {cancelMsg && (
            <div className="flex items-start gap-2 p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-sm">
              <CheckCircle size={13} className="text-emerald-400 shrink-0 mt-0.5" />
              <p className="font-mono text-[11px] text-emerald-300">{cancelMsg}</p>
            </div>
          )}

          {/* Cancel error */}
          {cancelError && (
            <div className="p-2.5 bg-accent/10 border border-accent/30 text-accent font-mono text-[11px] rounded-sm">
              ⚠ {cancelError}
            </div>
          )}

          {/* Retry error */}
          {retryError && (
            <div className="p-2.5 bg-accent/10 border border-accent/30 text-accent font-mono text-[11px] rounded-sm">
              ⚠ {retryError}
            </div>
          )}
        </div>

        {/* Footer actions */}
        {(order.paymentMethod === 'instapay' && order.status === 'pending' ? (
          <div className="px-5 pb-4" onClick={(e) => e.stopPropagation()}>
            <Link
              to={`/order/${order._id}/instapay-instructions`}
              className="inline-flex items-center gap-2 px-4 py-2 border border-border hover:border-text-primary text-text-muted hover:text-white font-heading font-bold text-[11px] uppercase tracking-widest rounded-sm transition-colors cursor-pointer"
            >
              View Instructions
            </Link>
          </div>
        ) : (order.paymentMethod || 'visa') === 'visa' && canRetry ? (
          <div className="px-5 pb-4" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={handleRetry}
              disabled={retrying}
              className="inline-flex items-center gap-2 px-4 py-2 bg-accent hover:bg-accent-hover text-white font-heading font-bold text-[11px] uppercase tracking-widest rounded-sm transition-all duration-200 shadow-md shadow-accent/20 disabled:opacity-50"
            >
              {retrying ? (
                <><Loader2 size={13} className="animate-spin" /> Retrying...</>
              ) : (
                <><RotateCw size={13} /> Retry Payment</>
              )}
            </button>
          </div>
        ) : null)}
      </div>
    </>
  );
};

// ─── Orders Page ────────────────────────────────────────────────────────────────
const OrdersPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { clearCart } = useCart();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const highlightId = searchParams.get('highlight');  // orderId to highlight
  const highlightStatus = searchParams.get('status'); // 'success' | 'failure'

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Clear the cart as soon as the user reaches the orders page
  // (covers both success and failure — order has been submitted either way)
  useEffect(() => {
    clearCart();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.orders.getMyOrders();
      // Most recent first
      setOrders([...res.data].reverse());
    } catch (err: any) {
      setError(err.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login');
    }
  }, [authLoading, user, navigate]);

  useEffect(() => {
    if (!authLoading && user) {
      fetchOrders();
    }
  }, [authLoading, user, fetchOrders]);

  // When an order is cancelled, update its status locally without a full re-fetch
  const handleOrderCancelled = useCallback((orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o._id === orderId ? { ...o, status: 'cancelled' } : o))
    );
  }, []);

  // Banner config from callback status
  const showBanner = !!highlightId && !!highlightStatus;
  const bannerSuccess = highlightStatus === 'success';

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Page header */}
        <div className="border-b border-border py-8">
          <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-text-muted">
              <span>Account</span>
              <span className="text-text-dim">/</span>
              <span className="text-text-secondary">Orders</span>
            </div>
            <h1 className="font-heading font-black text-4xl md:text-5xl uppercase tracking-tight text-white">
              My Orders
            </h1>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto px-6 py-8 flex flex-col gap-6">

          {/* Payment result banner */}
          {showBanner && (
            <div
              className={`flex items-start gap-3 p-4 rounded-sm border ${
                bannerSuccess
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-accent/10 border-accent/30 text-accent'
              }`}
            >
              {bannerSuccess ? <CheckCircle size={18} className="shrink-0 mt-0.5" /> : <XCircle size={18} className="shrink-0 mt-0.5" />}
              <div>
                <p className="font-heading font-bold text-sm uppercase tracking-wide">
                  {bannerSuccess ? 'Payment Confirmed!' : 'Payment Failed'}
                </p>
                <p className="font-mono text-[11px] mt-0.5 opacity-80">
                  {bannerSuccess
                    ? 'Your order has been placed and payment confirmed. Check the details below.'
                    : 'Your payment was not completed. Use the Retry Payment button on your order below.'}
                </p>
              </div>
            </div>
          )}

          {/* Content */}
          {loading || authLoading ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <Loader2 className="animate-spin text-accent" size={36} />
              <p className="font-mono text-xs uppercase tracking-widest text-text-muted">Loading orders…</p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <XCircle className="text-accent" size={48} strokeWidth={1} />
              <p className="font-mono text-xs uppercase tracking-widest text-accent">{error}</p>
              <button
                onClick={fetchOrders}
                className="inline-flex items-center gap-2 px-4 py-2 border border-border text-text-muted hover:text-white hover:border-white font-heading font-bold text-xs uppercase tracking-widest rounded-sm transition-colors"
              >
                <RotateCw size={14} /> Try Again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-6">
              <Package className="text-text-dim" size={64} strokeWidth={1} />
              <div className="text-center">
                <h2 className="font-heading font-black text-2xl uppercase tracking-wide text-text-secondary mb-2">No Orders Yet</h2>
                <p className="text-sm text-text-muted">You haven't placed any orders. Start shopping!</p>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to="/men"
                  className="inline-flex items-center gap-2 font-heading font-bold text-[13px] tracking-widest uppercase px-6 py-3 rounded-sm bg-accent text-white hover:bg-accent-hover transition-all duration-150"
                >
                  Shop Now <ArrowRight size={16} />
                </Link>
                <Link
                  to="/cart"
                  className="inline-flex items-center gap-2 font-heading font-bold text-[13px] tracking-widest uppercase px-6 py-3 rounded-sm border border-border text-text-muted hover:text-white hover:border-white transition-colors"
                >
                  <ShoppingBag size={16} /> View Cart
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {/* Refresh button */}
              <div className="flex items-center justify-between">
                <p className="font-mono text-[11px] text-text-dim uppercase tracking-wider">
                  {orders.length} order{orders.length !== 1 ? 's' : ''}
                </p>
                <button
                  onClick={fetchOrders}
                  className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-text-muted hover:text-white transition-colors"
                >
                  <RotateCw size={12} /> Refresh
                </button>
              </div>

              {orders.map((order) => (
                <OrderCard
                  key={order._id}
                  order={order}
                  highlight={order._id === highlightId}
                  highlightStatus={highlightStatus}
                  onCancelled={handleOrderCancelled}
                />
              ))}

              {/* Keep shopping */}
              <div className="flex justify-center pt-4">
                <Link
                  to="/men"
                  className="inline-flex items-center gap-2 font-heading font-bold text-[12px] tracking-widest uppercase px-5 py-2.5 rounded-sm border border-border text-text-muted hover:text-white hover:border-white transition-colors"
                >
                  Continue Shopping <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default OrdersPage;
