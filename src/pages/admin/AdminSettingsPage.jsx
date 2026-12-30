import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { RupiahInput } from '../../components/common/RupiahInput';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi } from '../../services/adminApi';
import { extractApiError } from '../../services/api';

function parseBankAccounts(raw) {
  try {
    const parsed = typeof raw === 'string' ? JSON.parse(raw || '[]') : raw;
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function SettingsEditor({ initialSettings }) {
  const qc = useQueryClient();
  const [form, setForm] = useState(initialSettings);
  const [banks, setBanks] = useState(() => parseBankAccounts(initialSettings.bank_accounts));
  const [qrisCode, setQrisCode] = useState('');
  const [savingQrisCode, setSavingQrisCode] = useState(false);
  const [uploadingQris, setUploadingQris] = useState(false);
  const [togglingKey, setTogglingKey] = useState('');
  const [saving, setSaving] = useState(false);

  const trackingEnabled = Boolean(form.order_tracking_enabled ?? true);
  const whatsappCheckoutEnabled = Boolean(form.whatsapp_checkout_enabled ?? true);
  const qrisConfigured = Boolean(form.qris_configured);
  const qrisEnabled = qrisConfigured && Boolean(form.qris_enabled);
  const qrisDynamic = qrisConfigured && Boolean(form.qris_dynamic);
  const promoBannerEnabled = Boolean(form.promo_banner_enabled ?? true);

  const handleToggleFeature = async (key, nextValue, messages) => {
    setTogglingKey(key);
    try {
      await adminApi.updateSettings({ [key]: nextValue });
      setForm((prev) => ({ ...prev, [key]: nextValue }));
      toast.success(nextValue ? messages.on : messages.off);
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      qc.invalidateQueries({ queryKey: ['store-config'] });
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setTogglingKey('');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanedBanks = banks
        .filter((b) => b.bank_name?.trim() && b.account_number?.trim())
        .map((b) => ({
          bank_name: b.bank_name.trim(),
          account_number: b.account_number.trim(),
          account_holder: (b.account_holder || '').trim(),
        }));

      // QRIS status has its own switch and upload, so it is never saved from here.
      const { qris_enabled: _enabled, qris_configured: _configured, qris_dynamic: _dynamic, ...rest } = form;
      await adminApi.updateSettings({
        ...rest,
        order_tracking_enabled: trackingEnabled,
        whatsapp_checkout_enabled: whatsappCheckoutEnabled,
        promo_banner_enabled: promoBannerEnabled,
        bank_accounts: JSON.stringify(cleanedBanks),
      });
      toast.success('Pengaturan toko & PO berhasil disimpan.');
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      qc.invalidateQueries({ queryKey: ['store-config'] });
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const applyQrisState = (res) => {
    setForm((prev) => ({ ...prev, ...res.data }));
    if (res.data?.qris_dynamic) toast.success(res.message);
    else toast.warning(res.message, { duration: 9000 });
    qc.invalidateQueries({ queryKey: ['admin-settings'] });
    qc.invalidateQueries({ queryKey: ['store-config'] });
  };

  const handleSaveQrisCode = async () => {
    if (!qrisCode.trim()) return;
    setSavingQrisCode(true);
    try {
      applyQrisState(await adminApi.saveQrisPayload(qrisCode.trim()));
      setQrisCode('');
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setSavingQrisCode(false);
    }
  };

  const handleUploadQris = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const fd = new FormData();
    fd.append('qris_image', file);
    setUploadingQris(true);
    try {
      applyQrisState(await adminApi.uploadQrisImage(fd));
    } catch (err) {
      toast.error(extractApiError(err));
    } finally {
      setUploadingQris(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Feature Toggle Cards (Super Admin Only) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E5E7EB] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-heritage text-lg font-semibold text-[#13462E]">
                Lacak Pesanan Publik
              </h2>
              <span
                className={`px-2 py-0.5 rounded-sm text-[11px] font-semibold uppercase border ${
                  trackingEnabled
                    ? 'bg-[#EBF3EA] text-[#13462E] border-[#13462E]/25'
                    : 'bg-stone-100 text-stone-600 border-stone-300'
                }`}
              >
                {trackingEnabled ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
            <p className="text-xs text-[#5C5F60]">
              Tampilkan menu &amp; halaman pelacakan status pesanan (/tracking) untuk pembeli.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={trackingEnabled}
            disabled={togglingKey === 'order_tracking_enabled'}
            onClick={() =>
              handleToggleFeature('order_tracking_enabled', !trackingEnabled, {
                on: 'Fitur Lacak Pesanan diaktifkan.',
                off: 'Fitur Lacak Pesanan dinonaktifkan.',
              })
            }
            className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-sm border text-xs font-semibold shrink-0 transition-colors ${
              trackingEnabled
                ? 'bg-[#13462E] text-white border-[#13462E] hover:bg-[#191C1E]'
                : 'bg-white text-[#191C1E] border-[#E5E7EB] hover:border-[#13462E]'
            } disabled:opacity-50`}
          >
            <span
              className={`w-8 h-4 rounded-full relative transition-colors ${
                trackingEnabled ? 'bg-[#C9A24D]' : 'bg-stone-300'
              }`}
            >
              <span
                className={`w-3 h-3 rounded-full bg-white absolute top-0.5 transition-all ${
                  trackingEnabled ? 'left-[18px]' : 'left-0.5'
                }`}
              />
            </span>
            <span>{togglingKey === 'order_tracking_enabled' ? '...' : trackingEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-heritage text-lg font-semibold text-[#13462E]">
                Beli Lewat WhatsApp
              </h2>
              <span
                className={`px-2 py-0.5 rounded-sm text-[11px] font-semibold uppercase border ${
                  whatsappCheckoutEnabled
                    ? 'bg-[#EBF3EA] text-[#13462E] border-[#13462E]/25'
                    : 'bg-stone-100 text-stone-600 border-stone-300'
                }`}
              >
                {whatsappCheckoutEnabled ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
            <p className="text-xs text-[#5C5F60]">
              Izinkan pembeli memesan langsung ke WhatsApp Panitia setelah memilih produk (tetap tercatat di sistem).
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={whatsappCheckoutEnabled}
            disabled={togglingKey === 'whatsapp_checkout_enabled'}
            onClick={() =>
              handleToggleFeature('whatsapp_checkout_enabled', !whatsappCheckoutEnabled, {
                on: 'Opsi Beli Lewat WhatsApp diaktifkan.',
                off: 'Opsi Beli Lewat WhatsApp dinonaktifkan.',
              })
            }
            className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-sm border text-xs font-semibold shrink-0 transition-colors ${
              whatsappCheckoutEnabled
                ? 'bg-[#13462E] text-white border-[#13462E] hover:bg-[#191C1E]'
                : 'bg-white text-[#191C1E] border-[#E5E7EB] hover:border-[#13462E]'
            } disabled:opacity-50`}
          >
            <span
              className={`w-8 h-4 rounded-full relative transition-colors ${
                whatsappCheckoutEnabled ? 'bg-[#C9A24D]' : 'bg-stone-300'
              }`}
            >
              <span
                className={`w-3 h-3 rounded-full bg-white absolute top-0.5 transition-all ${
                  whatsappCheckoutEnabled ? 'left-[18px]' : 'left-0.5'
                }`}
              />
            </span>
            <span>{togglingKey === 'whatsapp_checkout_enabled' ? '...' : whatsappCheckoutEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-sm p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="font-heritage text-lg font-semibold text-[#13462E]">
                Banner Promo Atas
              </h2>
              <span
                className={`px-2 py-0.5 rounded-sm text-[11px] font-semibold uppercase border ${
                  promoBannerEnabled
                    ? 'bg-[#EBF3EA] text-[#13462E] border-[#13462E]/25'
                    : 'bg-stone-100 text-stone-600 border-stone-300'
                }`}
              >
                {promoBannerEnabled ? 'Aktif' : 'Nonaktif'}
              </span>
            </div>
            <p className="text-xs text-[#5C5F60]">
              Tampilkan teks promo kode voucher di bar paling atas storefront.
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={promoBannerEnabled}
            disabled={togglingKey === 'promo_banner_enabled'}
            onClick={() =>
              handleToggleFeature('promo_banner_enabled', !promoBannerEnabled, {
                on: 'Banner Promo Atas diaktifkan.',
                off: 'Banner Promo Atas dinonaktifkan.',
              })
            }
            className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-sm border text-xs font-semibold shrink-0 transition-colors ${
              promoBannerEnabled
                ? 'bg-[#13462E] text-white border-[#13462E] hover:bg-[#191C1E]'
                : 'bg-white text-[#191C1E] border-[#E5E7EB] hover:border-[#13462E]'
            } disabled:opacity-50`}
          >
            <span
              className={`w-8 h-4 rounded-full relative transition-colors ${
                promoBannerEnabled ? 'bg-[#C9A24D]' : 'bg-stone-300'
              }`}
            >
              <span
                className={`w-3 h-3 rounded-full bg-white absolute top-0.5 transition-all ${
                  promoBannerEnabled ? 'left-[18px]' : 'left-0.5'
                }`}
              />
            </span>
            <span>{togglingKey === 'promo_banner_enabled' ? '...' : promoBannerEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm p-6 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <label className="block text-xs font-semibold mb-1">Nama Toko *</label>
          <input required value={form.store_name || ''} onChange={(e) => setForm({ ...form, store_name: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Tagline</label>
          <input value={form.store_tagline || ''} onChange={(e) => setForm({ ...form, store_tagline: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">WhatsApp Admin (628...) *</label>
          <input required value={form.store_whatsapp || ''} onChange={(e) => setForm({ ...form, store_whatsapp: e.target.value })} placeholder="6281234567890" className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          <p className="text-[11px] text-[#5C5F60] mt-1">Wajib diisi agar tombol Beli via WhatsApp langsung masuk ke aplikasi WA panitia.</p>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Email Toko</label>
          <input type="email" value={form.store_email || ''} onChange={(e) => setForm({ ...form, store_email: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1">Alamat Pondok Pesantren</label>
          <textarea rows={2} value={form.store_address || ''} onChange={(e) => setForm({ ...form, store_address: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1">Lokasi Pengambilan (Pickup)</label>
          <input value={form.pickup_location_info || ''} onChange={(e) => setForm({ ...form, pickup_location_info: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Label Banner Promo</label>
          <input value={form.promo_banner_label || ''} onChange={(e) => setForm({ ...form, promo_banner_label: e.target.value })} placeholder="MILAD 2 ABAD (1826–2026)" className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Teks Banner Promo</label>
          <input value={form.promo_banner_text || ''} onChange={(e) => setForm({ ...form, promo_banner_text: e.target.value })} placeholder="Gunakan kode MILAD2ABAD saat checkout untuk diskon 10%" className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
        </div>
      </div>

      <div className="bg-white border border-[#E5E7EB] rounded-sm p-6 space-y-5 text-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Ongkir Flat (Rp)</label>
            <RupiahInput min={0} required value={form.shipping_flat_rate ?? 0} onChange={(e) => setForm({ ...form, shipping_flat_rate: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Batas Waktu Bayar (Jam)</label>
            <input type="number" required value={form.payment_expiry_hours || 24} onChange={(e) => setForm({ ...form, payment_expiry_hours: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Default DP PO (%)</label>
            <input type="number" min={1} max={100} required value={form.po_default_dp_percentage || 50} onChange={(e) => setForm({ ...form, po_default_dp_percentage: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center border-t border-[#E5E7EB] pt-4">
          <div className="md:col-span-12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-heritage text-lg font-semibold text-[#13462E]">Pembayaran QRIS</h2>
                <span
                  className={`px-2 py-0.5 rounded-sm text-[11px] font-semibold uppercase border ${
                    qrisEnabled
                      ? 'bg-[#EBF3EA] text-[#13462E] border-[#13462E]/25'
                      : 'bg-stone-100 text-stone-600 border-stone-300'
                  }`}
                >
                  {!qrisConfigured ? 'Belum ada QRIS' : qrisEnabled ? 'Aktif' : 'Nonaktif'}
                </span>
                {qrisConfigured && (
                  <span
                    className={`px-2 py-0.5 rounded-sm text-[11px] font-semibold uppercase border ${
                      qrisDynamic
                        ? 'bg-[#EBF3EA] text-[#13462E] border-[#13462E]/25'
                        : 'bg-[#FFEFD4] text-[#937121] border-[#C9A24D]/60'
                    }`}
                  >
                    {qrisDynamic ? 'Nominal otomatis' : 'Nominal manual'}
                  </span>
                )}
              </div>
              <p className="text-xs text-[#5C5F60]">
                {!qrisConfigured
                  ? 'Unggah gambar QRIS dulu. Selama belum ada, pilihan QRIS tidak tampil ke pembeli.'
                  : qrisDynamic
                    ? 'QR dibuat khusus per pesanan dan nominalnya mengikuti total tagihan.'
                    : 'Kode belum terbaca, jadi pembeli melihat gambar QRIS biasa dan mengetik nominal sendiri.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={qrisEnabled}
              aria-label="Aktifkan pembayaran QRIS"
              disabled={!qrisConfigured || togglingKey === 'qris_enabled'}
              onClick={() =>
                handleToggleFeature('qris_enabled', !qrisEnabled, {
                  on: 'Pembayaran QRIS diaktifkan.',
                  off: 'Pembayaran QRIS dinonaktifkan.',
                })
              }
              className={`inline-flex items-center gap-2.5 px-4 py-2 rounded-sm border text-xs font-semibold shrink-0 self-start transition-colors ${
                qrisEnabled
                  ? 'bg-[#13462E] text-white border-[#13462E] hover:bg-[#191C1E]'
                  : 'bg-white text-[#191C1E] border-[#E5E7EB] hover:border-[#13462E]'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <span className={`w-8 h-4 rounded-full relative transition-colors ${qrisEnabled ? 'bg-[#C9A24D]' : 'bg-stone-300'}`}>
                <span
                  className={`w-3 h-3 rounded-full bg-white absolute top-0.5 transition-all ${
                    qrisEnabled ? 'left-[18px]' : 'left-0.5'
                  }`}
                />
              </span>
              <span>{togglingKey === 'qris_enabled' ? '...' : qrisEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>
          <div className="md:col-span-8 space-y-3">
            <div>
              <label className="block text-xs font-semibold mb-1">Nama Merchant QRIS</label>
              <input value={form.qris_merchant_name || ''} onChange={(e) => setForm({ ...form, qris_merchant_name: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
            </div>
            <div>
              <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-sm bg-[#13462E] text-white text-xs font-semibold cursor-pointer hover:bg-[#191C1E]">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingQris ? 'Mengunggah QRIS...' : 'Unggah Gambar QRIS Resmi'}</span>
                <input type="file" accept=".jpg,.jpeg,.png,.webp" disabled={uploadingQris} onChange={handleUploadQris} className="hidden" />
              </label>
              <p className="text-[11px] text-[#5C5F60] mt-1">Gunakan QRIS statis (tanpa nominal). Format JPG, PNG, atau WebP (maks. 5MB).</p>
            </div>
            {qrisConfigured && !qrisDynamic && (
              <div>
                <label htmlFor="qris-code" className="block text-xs font-semibold mb-1">Atau tempel teks kode QRIS</label>
                <div className="flex gap-2">
                  <input
                    id="qris-code"
                    value={qrisCode}
                    onChange={(e) => setQrisCode(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveQrisCode();
                      }
                    }}
                    placeholder="00020101021126..."
                    className="flex-1 min-w-0 rounded-sm border border-[#E5E7EB] px-3 py-2 font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleSaveQrisCode}
                    disabled={savingQrisCode || !qrisCode.trim()}
                    className="px-3.5 py-2 rounded-sm border border-[#E5E7EB] text-xs font-semibold hover:border-[#13462E] disabled:opacity-50"
                  >
                    {savingQrisCode ? 'Menyimpan...' : 'Simpan Kode'}
                  </button>
                </div>
                <p className="text-[11px] text-[#5C5F60] mt-1">Pindai QRIS dengan aplikasi pembaca QR biasa, lalu salin teks hasilnya ke sini.</p>
              </div>
            )}
          </div>
          <div className="md:col-span-4 flex justify-start md:justify-end">
            {form.qris_image_url ? (
              <img src={form.qris_image_url} alt="Preview QRIS" className="w-28 h-28 object-contain bg-[#F4F5F7] p-2 rounded-sm border border-[#E5E7EB]" />
            ) : (
              <div className="w-28 h-28 bg-[#F4F5F7] rounded-sm border border-[#E5E7EB] flex items-center justify-center text-xs text-[#5C5F60]">
                Belum ada QRIS
              </div>
            )}
          </div>
        </div>

        <div className="space-y-3 border-t border-[#E5E7EB] pt-4">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold">Daftar Rekening Bank Resmi Panitia</label>
            <button
              type="button"
              onClick={() => setBanks([...banks, { bank_name: '', account_number: '', account_holder: '' }])}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border border-[#E5E7EB] text-xs font-semibold hover:border-[#13462E]"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Rekening
            </button>
          </div>
          <div className="space-y-2">
            {banks.map((bank, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-[#F4F5F7] p-2.5 rounded-sm border border-[#E5E7EB]">
                <input
                  value={bank.bank_name || ''}
                  onChange={(e) => setBanks(banks.map((b, i) => (i === idx ? { ...b, bank_name: e.target.value } : b)))}
                  placeholder="Nama Bank (mis. BSI)"
                  className="sm:col-span-4 rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  value={bank.account_number || ''}
                  onChange={(e) => setBanks(banks.map((b, i) => (i === idx ? { ...b, account_number: e.target.value } : b)))}
                  placeholder="No. Rekening"
                  className="sm:col-span-3 rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs font-mono"
                />
                <input
                  value={bank.account_holder || ''}
                  onChange={(e) => setBanks(banks.map((b, i) => (i === idx ? { ...b, account_holder: e.target.value } : b)))}
                  placeholder="Atas Nama"
                  className="sm:col-span-4 rounded-sm border border-[#E5E7EB] bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setBanks(banks.filter((_, i) => i !== idx))}
                  className="sm:col-span-1 inline-flex items-center justify-center p-1.5 text-[#BA1A1A] hover:bg-rose-50 rounded-sm"
                  title="Hapus rekening"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#E5E7EB] pt-4">
          <label className="block text-xs font-semibold mb-1">Syarat &amp; Catatan Standar PO</label>
          <textarea rows={2} value={form.po_terms || ''} onChange={(e) => setForm({ ...form, po_terms: e.target.value })} className="w-full rounded-sm border border-[#E5E7EB] px-3 py-2" />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-6 py-3 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] font-semibold text-sm hover:bg-[#FFEFD4]"
      >
        {saving ? 'Menyimpan...' : 'Simpan Pengaturan'}
      </button>
    </form>
  );
}

export function AdminSettingsPage() {
  useDocumentTitle('Pengaturan Toko & PO');
  const { data: settings } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: adminApi.getSettings,
  });

  if (!settings) {
    return <div className="p-6 text-sm text-[#5C5F60]">Memuat pengaturan...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heritage text-2xl sm:text-3xl font-semibold text-[#13462E]">Pengaturan Toko &amp; PO</h1>
        <p className="text-sm text-[#5C5F60]">Khusus Super Admin — kelola identitas toko, rekening bank, QRIS resmi, ongkir, serta parameter default Purchase Order.</p>
      </div>
      <SettingsEditor initialSettings={settings} />
    </div>
  );
}
