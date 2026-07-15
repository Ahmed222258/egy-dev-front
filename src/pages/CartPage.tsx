import React, { useState } from 'react';
import { Truck, Shield, ShoppingBag, ChevronRight, CreditCard, Smartphone } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import CartItem from '../components/ui/CartItem';
import OrderSummary from '../components/ui/OrderSummary';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

const CartPage: React.FC = () => {
  const { items, updateQuantity, removeItem } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'instapay' | 'cash_on_delivery'>('instapay');

  const subtotal = items.reduce((sum, item) => {
    const numericPrice = parseFloat(item.price.replace(/[^0-9.-]+/g, '')) || 0;
    return sum + numericPrice * item.quantity;
  }, 0);
  const codFee = paymentMethod === 'cash_on_delivery' ? 20 : 0;
  const total = subtotal + codFee;

  const handleCheckout = async () => {
    if (items.length === 0) return;

    // Must be logged in to checkout
    if (!user) {
      navigate('/login');
      return;
    }

    if (!address.trim() || !city.trim() || !country.trim()) {
      setCheckoutError('Please enter a complete shipping address');
      return;
    }

    setCheckoutLoading(true);
    setCheckoutError('');

    try {
      // Step 1 — Create the order
      const orderItems = items.map(item => ({
        product: String(item.productId),
        quantity: item.quantity,
        variant: {
          size:  item.size || undefined,
          color: item.color || undefined,
        },
      }));

      const orderResult = await api.orders.createOrder(
        orderItems,
        { address, city, country },
        paymentMethod
      );

      const orderId = orderResult.data._id;

      // visa payment disabled
      // if (paymentMethod === 'visa') {
      //   const payResult = await api.payment.createPaymentSession(orderId);
      //   window.location.href = payResult.checkoutUrl;
      // } else
      if (paymentMethod === 'instapay') {
        navigate(`/order/${orderId}/instapay-instructions`);
      } else {
        navigate(`/order/${orderId}/success`);
      }

    } catch (e: any) {
      setCheckoutError(e.message || 'Checkout failed. Please try again.');
      setCheckoutLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Page Header */}
        <div className="border-b border-border py-8">
          <div className="max-w-[1280px] mx-auto px-6 flex flex-col gap-2">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-text-muted">
              <span>Logistics</span>
              <span className="text-text-dim">/</span>
              <span className="text-text-secondary">Cart</span>
            </div>
            <h1 className="font-heading font-black text-4xl md:text-5xl uppercase tracking-tight text-white">Your Payload</h1>
          </div>
        </div>

        <div className="max-w-[1280px] mx-auto px-6 py-8">
          {checkoutError && (
            <div className="mb-6 p-4 bg-accent/10 border border-accent/30 text-accent font-mono text-xs rounded-sm tracking-wide">
              ⚠ {checkoutError}
            </div>
          )}

          {items.length === 0 ? (
            /* Empty Cart */
            <div className="flex flex-col items-center justify-center py-24 gap-6">
              <ShoppingBag className="text-text-dim" size={64} strokeWidth={1} />
              <div className="text-center">
                <h2 className="font-heading font-black text-2xl uppercase tracking-wide text-text-secondary mb-2">Your Cart is Empty</h2>
                <p className="text-sm text-text-muted">Add some high-performance gear to get started.</p>
              </div>
              <div className="flex items-center gap-3 flex-wrap justify-center">
                <a
                  href="/men"
                  className="inline-flex items-center gap-2 font-heading font-bold text-[13px] tracking-widest uppercase px-6 py-3 rounded-sm bg-accent text-white hover:bg-accent-hover transition-all duration-150"
                >
                  Shop Now <ChevronRight size={16} />
                </a>
                <a
                  href="/orders"
                  className="inline-flex items-center gap-2 font-heading font-bold text-[13px] tracking-widest uppercase px-6 py-3 rounded-sm border border-border text-text-muted hover:text-white hover:border-white transition-colors"
                >
                  View My Orders
                </a>
              </div>
            </div>

          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Items column */}
              <div className="lg:col-span-2 flex flex-col gap-4">
                {items.map((item) => (
                  <CartItem
                    key={item.id}
                    {...item}
                    attributes={{
                      ...(item.size ? { Size: item.size } : {}),
                      ...(item.color ? { Color: item.color } : {})
                    }}
                    onQuantityChange={updateQuantity}
                    onRemove={removeItem}
                  />
                ))}

                {/* Checkout Form */}
                <div className="glass-panel border border-border rounded-sm p-6 flex flex-col gap-6 mt-2">
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="w-4 h-0.5 bg-accent" />
                      <h2 className="font-heading font-black text-lg uppercase tracking-wider text-white">Logistics & Destination</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-widest text-text-muted mb-1">
                          Street Address
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2.5 bg-surface-2 border border-border rounded-sm text-xs font-mono text-white placeholder:text-text-dim focus:border-accent focus:outline-none transition-colors duration-150"
                          placeholder="e.g. 123 Racing St"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-widest text-text-muted mb-1">
                          City
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2.5 bg-surface-2 border border-border rounded-sm text-xs font-mono text-white placeholder:text-text-dim focus:border-accent focus:outline-none transition-colors duration-150"
                          placeholder="e.g. Cairo"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          required
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase tracking-widest text-text-muted mb-1">
                          Country
                        </label>
                        <input
                          type="text"
                          className="w-full px-3 py-2.5 bg-surface-2 border border-border rounded-sm text-xs font-mono text-white placeholder:text-text-dim focus:border-accent focus:outline-none transition-colors duration-150"
                          placeholder="e.g. Egypt"
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="w-4 h-0.5 bg-accent" />
                      <h2 className="font-heading font-black text-lg uppercase tracking-wider text-white">Payment Method</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {[
                        // { id: 'visa', label: 'Visa / Mastercard', desc: 'Secure online card processing via Paymob.', icon: <CreditCard size={20} /> },
                        { id: 'instapay', label: 'Instapay Transfer', desc: 'DM us on Instagram to complete your InstaPay payment.', icon: <Smartphone size={20} /> },
                        { id: 'cash_on_delivery', label: 'Cash on Delivery', desc: 'Pay in cash to the courier at your doorstep.', icon: <Truck size={20} /> },
                      ].map((method) => {
                        const isSelected = paymentMethod === method.id;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => setPaymentMethod(method.id as any)}
                            className={`flex flex-col text-left p-4 rounded-sm border transition-all duration-200 cursor-pointer ${
                              isSelected
                                ? 'bg-surface-3 border-accent shadow-[0_0_12px_rgba(232,0,13,0.15)]'
                                : 'bg-surface-2 border-border hover:border-border-2'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <div className={isSelected ? 'text-accent' : 'text-text-muted'}>
                                {method.icon}
                              </div>
                              <span className="font-heading font-bold text-xs uppercase tracking-wider text-white">
                                {method.label}
                              </span>
                            </div>
                            <p className="text-[10px] text-text-muted leading-relaxed font-mono">
                              {method.desc}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Info strip */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                  {[
                    { icon: <Truck size={20} />, title: 'Express Courier', description: 'Next day pit-stop delivery for all orders placed before 16:00 GMT.' },
                    { icon: <Shield size={20} />, title: 'FIA Approved Gear', description: 'All technical wear meets the latest safety standards and durability specs.' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-3 p-4 bg-surface border border-border rounded-sm">
                      <div className="text-accent shrink-0">{item.icon}</div>
                      <div>
                        <div className="font-heading font-bold text-xs uppercase tracking-wider text-white mb-0.5">{item.title}</div>
                        <div className="text-[11px] text-text-muted leading-relaxed">{item.description}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Summary column */}
              <div className="lg:col-span-1">
                <OrderSummary
                  rows={[
                    { label: 'Subtotal', value: `$${subtotal.toFixed(2)}` },
                    ...(paymentMethod === 'cash_on_delivery' ? [{ label: 'Cash on Delivery Fee', value: '$20.00' }] : []),
                  ]}
                  total={`$${total.toFixed(2)}`}
                  totalLabel="Total Load"
                  checkoutLabel={checkoutLoading ? 'Processing...' : 'Proceed to Checkout'}
                  onCheckout={handleCheckout}
                  shopLinks={[
                    { label: 'Shop by Team', href: '/shop-by-team' },
                    { label: 'Continue Shopping', href: '/men' },
                  ]}
                />
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default CartPage;
