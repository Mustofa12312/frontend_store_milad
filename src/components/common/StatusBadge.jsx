import { ORDER_STATUS_META, PAYMENT_STATUS_META } from '../../utils/formatters';

export function OrderStatusBadge({ status }) {
  const meta = ORDER_STATUS_META[status] || { label: status, badge: 'bg-stone-100 text-stone-700 border-stone-200' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badge}`}>
      {meta.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }) {
  const meta = PAYMENT_STATUS_META[status] || { label: status, badge: 'bg-stone-100 text-stone-700 border-stone-200' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${meta.badge}`}>
      {meta.label}
    </span>
  );
}
