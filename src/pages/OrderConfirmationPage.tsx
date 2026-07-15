import React, { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { CheckCircle2, Copy, Check, Info, FileText, ArrowRight, Loader2 } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { api, Order } from '../services/api';
import { useCart } from '../context/CartContext';

interface OrderConfirmationPageProps {
  mode?: 'instapay' | 'cod';
}

const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({ mode: propMode }) => {
  const { orderId } = useParams<{ orderId: string }>();
  const location = useLocation();
  const { clearCart } = useCart();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  // Determine mode dynamically from path if not passed as prop
  const mode = propMode || (location.pathname.includes('instapay-instructions') ? 'instapay' : 'cod');

  useEffect(() => {
    // Clear cart immediately on successful order placement
    clearCart();

    const fetchOrderDetails = async () => {
      if (!orderId) return;
      try {
        setLoading(true);
        let orderData: Order | null = null;
        try {
          const res = await api.orders.getOrderById(orderId);
          orderData = res.data;
        } catch {
          // Fallback: search in orders list
          const res = await api.orders.getMyOrders();
          orderData = res.data.find((o) => o._id === orderId) || null;
        }

        if (orderData) {
          setOrder(orderData);
        } else {
          setError('Order not found');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to retrieve order details.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrderDetails();
  }, [orderId]);

  const copyToClipboard = (text: string, setCopied: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Safe calculation of total price of items + tax
  const calculateTotal = () => {
    if (!order) return '$0.00';
    if (order.totalAmount !== undefined && order.totalAmount !== null) {
      return `$${order.totalAmount.toFixed(2)}`;
    }
    // If backend returns total amount directly, use it if available, else sum items
    const subtotal = order.items.reduce((sum, item) => {
      const price = item.product?.price || 0;
      return sum + price * item.quantity;
    }, 0);
    const tax = subtotal * 0.08;
    const codFee = order.paymentMethod === 'cash_on_delivery' ? 20 : 0;
    return `$${(subtotal + tax + codFee).toFixed(2)}`;
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-[800px] w-full mx-auto px-6 py-12 md:py-20 flex flex-col justify-center">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="animate-spin text-accent" size={40} />
            <p className="font-mono text-xs uppercase tracking-widest text-text-muted">
              Loading order payload...
            </p>
          </div>
        ) : error || !order ? (
          <div className="glass-panel rounded-sm border border-accent/20 p-8 text-center flex flex-col items-center gap-4">
            <h2 className="font-heading font-black text-2xl uppercase tracking-wider text-accent">
              Telemetry Error
            </h2>
            <p className="text-sm text-text-secondary max-w-md">
              {error || 'Unable to retrieve order details. Please verify your internet connection or check your orders dashboard.'}
            </p>
            <Link
              to="/orders"
              className="inline-flex items-center gap-2 px-6 py-3 bg-accent hover:bg-accent-hover text-white font-heading font-bold text-xs uppercase tracking-widest rounded-sm transition-colors mt-2"
            >
              Go To My Orders
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-8 animate-fadeIn">
            {/* Header Status */}
            <div className="text-center flex flex-col items-center gap-3">
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-2">
                <CheckCircle2 size={36} strokeWidth={1.5} />
              </div>
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-accent">
                <span>Checkout Status</span>
                <span>/</span>
                <span className="text-text-secondary">{mode === 'instapay' ? 'Instapay Instructions' : 'COD Confirmation'}</span>
              </div>
              <h1 className="font-heading font-black text-4xl md:text-5xl uppercase tracking-tight text-white">
                {mode === 'instapay' ? 'Transfer Required' : 'Order Logged'}
              </h1>
              <p className="text-sm text-text-secondary max-w-lg">
                {mode === 'instapay'
                  ? 'Your order has been registered! Please complete the Instapay transfer below to finalize processing.'
                  : 'Your order has been successfully placed under Cash on Delivery. Prepare the payment upon arrival!'}
              </p>
            </div>

            {/* Order Details Panel */}
            <div className="glass-panel border border-border rounded-sm p-6 flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-border pb-3">
                <span className="font-heading font-bold text-xs uppercase tracking-wider text-white">Order Summary</span>
                <span className="font-mono text-[10px] text-text-dim">ID: {order._id}</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between">
                    <span className="text-text-muted uppercase">Shipment Target:</span>
                    <span className="text-white text-right max-w-[200px] truncate">{order.shippingAddress.address}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted uppercase">City / Country:</span>
                    <span className="text-white">{order.shippingAddress.city}, {order.shippingAddress.country}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex justify-between">
                    <span className="text-text-muted uppercase">Payment Mode:</span>
                    <span className="text-white uppercase font-bold">
                      {order.paymentMethod === 'instapay' ? 'Instapay' : 'Cash On Delivery'}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-1.5 md:border-0 md:pt-0">
                    <span className="text-text-muted uppercase font-bold text-accent">Total Load:</span>
                    <span className="text-white font-black text-sm">{calculateTotal()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Custom Payment Steps */}
            {mode === 'instapay' ? (
              <div className="glass-panel border border-accent/20 rounded-sm p-6 flex flex-col gap-6">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <Info size={16} className="text-accent" />
                    <h3 className="font-heading font-bold text-xs uppercase tracking-widest text-white">
                      Instapay Transfer Instructions
                    </h3>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed font-mono">
                    Please use the Instapay app on your phone to transfer the total amount of <strong className="text-white">{calculateTotal()}</strong> to the address below. Make sure to input the Reference Code in the description field.
                  </p>
                </div>

                <div className="flex flex-col gap-4">
                  {/* Address */}
                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[9px] uppercase tracking-widest text-text-muted">
                      Instapay VPA / Address
                    </label>
                    <div className="flex items-center justify-between p-3 bg-surface-2 border border-border rounded-sm">
                      <span className="font-mono text-xs text-white select-all">drift_egy@instapay</span>
                      <button
                        onClick={() => copyToClipboard('drift_egy@instapay', setCopiedAddress)}
                        className="text-text-muted hover:text-white transition-colors cursor-pointer"
                        title="Copy Address"
                      >
                        {copiedAddress ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Account Name */}
                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[9px] uppercase tracking-widest text-text-muted">
                      Account Beneficiary
                    </label>
                    <div className="p-3 bg-surface-2 border border-border rounded-sm font-mono text-xs text-white">
                      Drift Egypt Logistics Ltd.
                    </div>
                  </div>

                  {/* Order Reference */}
                  <div className="flex flex-col gap-1.5">
                    <label className="font-mono text-[9px] uppercase tracking-widest text-text-muted">
                      Reference Code (Put in Notes/Description)
                    </label>
                    <div className="flex items-center justify-between p-3 bg-surface-2 border border-border rounded-sm">
                      <span className="font-mono text-xs text-white font-bold select-all">{order._id}</span>
                      <button
                        onClick={() => copyToClipboard(order._id, setCopiedId)}
                        className="text-text-muted hover:text-white transition-colors cursor-pointer"
                        title="Copy Reference Code"
                      >
                        {copiedId ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-surface border border-border rounded-sm flex items-start gap-3">
                  <Info size={16} className="text-text-muted shrink-0 mt-0.5" />
                  <p className="text-[11px] text-text-muted leading-relaxed font-mono">
                    Once payment is confirmed by our admin team, your order status on the dashboard will update to "Paid" and the fulfillment process will begin immediately.
                  </p>
                </div>
              </div>
            ) : (
              <div className="glass-panel border border-border rounded-sm p-6 flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <h3 className="font-heading font-bold text-xs uppercase tracking-widest text-white">
                    Fulfillment Status: Pending Delivery
                  </h3>
                </div>
                <p className="text-xs text-text-secondary leading-relaxed font-mono">
                  Your order is being dispatched to our delivery team. Please keep the exact sum of <strong className="text-white">{calculateTotal()}</strong> ready in cash. Our courier will contact you on your registered phone number before arriving.
                </p>
                <div className="h-px bg-border my-2" />
                <div className="flex items-center gap-2 text-[11px] text-text-muted font-mono">
                  <FileText size={14} />
                  <span>An invoice has been sent to your registered email address.</span>
                </div>
              </div>
            )}

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                to="/orders"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 bg-accent hover:bg-accent-hover text-white font-heading font-bold text-xs uppercase tracking-widest rounded-sm transition-all duration-150 shadow-md shadow-accent/15"
              >
                Go To My Orders <ArrowRight size={14} />
              </Link>
              <Link
                to="/men"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 border border-border hover:border-text-primary text-text-muted hover:text-white font-heading font-bold text-xs uppercase tracking-widest rounded-sm transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default OrderConfirmationPage;
