export function formatRupiah(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDateTimeWIB(isoString) {
  if (!isoString) return '-';
  const date = new Date(isoString);
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(date) + ' WIB';
}

export function normalizeWhatsApp(phone) {
  if (!phone) return '';
  let digits = String(phone).replace(/\D+/g, '');
  if (digits.startsWith('0')) {
    digits = '62' + digits.slice(1);
  } else if (digits.startsWith('8')) {
    digits = '62' + digits;
  }
  return digits;
}

export function isValidWhatsApp(phone) {
  return /^628[1-9][0-9]{7,11}$/.test(normalizeWhatsApp(phone));
}

export const ORDER_STATUS_META = {
  PENDING_PAYMENT: { label: 'Menunggu Pembayaran', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  WAITING_VERIFICATION: { label: 'Menunggu Verifikasi', badge: 'bg-sky-100 text-sky-800 border-sky-200' },
  PROCESSING: { label: 'Sedang Diproses', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  READY_FOR_PICKUP: { label: 'Siap Diambil', badge: 'bg-teal-100 text-teal-800 border-teal-200' },
  SHIPPED: { label: 'Dalam Pengiriman', badge: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  COMPLETED: { label: 'Selesai', badge: 'bg-green-100 text-green-800 border-green-200' },
  CANCELLED: { label: 'Dibatalkan', badge: 'bg-rose-100 text-rose-800 border-rose-200' },
  EXPIRED: { label: 'Kedaluwarsa', badge: 'bg-stone-200 text-stone-700 border-stone-300' },
};

export const PAYMENT_STATUS_META = {
  UNPAID: { label: 'Belum Dibayar', badge: 'bg-amber-100 text-amber-800 border-amber-200' },
  WAITING_VERIFICATION: { label: 'Menunggu Verifikasi', badge: 'bg-sky-100 text-sky-800 border-sky-200' },
  PAID: { label: 'Lunas', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  REJECTED: { label: 'Ditolak — Unggah Ulang', badge: 'bg-rose-100 text-rose-800 border-rose-200' },
  EXPIRED: { label: 'Kedaluwarsa', badge: 'bg-stone-200 text-stone-700 border-stone-300' },
  REFUNDED: { label: 'Dikembalikan', badge: 'bg-purple-100 text-purple-800 border-purple-200' },
};
