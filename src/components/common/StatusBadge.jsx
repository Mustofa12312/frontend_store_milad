import { ORDER_STATUS_META, PAYMENT_STATUS_META } from '../../utils/formatters';

export function OrderStatusBadge({ status }) {
  const meta = ORDER_STATUS_META[status] || { label: status, badge: 'bg-[#F4F5F7] text-[#191C1E] border-[#E5E7EB]' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-sm text-xs font-semibold border ${meta.badge}`}>
      {meta.label}
    </span>
  );
}

export function PaymentStatusBadge({ status }) {
  const meta = PAYMENT_STATUS_META[status] || { label: status, badge: 'bg-[#F4F5F7] text-[#191C1E] border-[#E5E7EB]' };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-sm text-xs font-semibold border ${meta.badge}`}>
      {meta.label}
    </span>
  );
}
