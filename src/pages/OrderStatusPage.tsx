import React, { useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

/**
 * OrderStatusPage — thin redirect layer
 *
 * Paymob lands the browser here:
 *   /order/:orderId?status=success
 *   /order/:orderId?status=failure
 *
 * We immediately:
 *   1. Clear the cart (on success)
 *   2. Navigate to /orders?highlight=:orderId  (orders page handles the UI)
 */
const OrderStatusPage: React.FC = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { clearCart } = useCart();

  const status = searchParams.get('status'); // 'success' | 'failure' | null

  useEffect(() => {
    if (status === 'success') {
      clearCart();
    }
    // Redirect to Orders page; pass the orderId and status as query params
    // so the Orders page can highlight and show the toast there
    const target = orderId
      ? `/orders?highlight=${orderId}&status=${status ?? 'unknown'}`
      : '/orders';
    navigate(target, { replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Shown briefly while the redirect fires
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="animate-spin text-accent" size={40} />
        <p className="font-mono text-xs uppercase tracking-widest text-text-muted">
          Loading your orders...
        </p>
      </div>
    </div>
  );
};

export default OrderStatusPage;
