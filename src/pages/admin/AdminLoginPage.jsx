import { Lock } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';
import { adminApi } from '../../services/adminApi';
import { extractApiError } from '../../services/api';
import { useAdminAuthStore } from '../../stores/useAdminAuthStore';

export function AdminLoginPage() {
  useDocumentTitle('Login Admin');
  const navigate = useNavigate();
  const { token, user, setAuth } = useAdminAuthStore();

  const [email, setEmail] = useState(import.meta.env.DEV ? 'superadmin@panyeppen.com' : '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  if (token && user) {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await adminApi.login({ email, password });
      setAuth(res.data.token, res.data.user);
      toast.success(`Selamat datang, ${res.data.user.name}`);
      navigate('/admin');
    } catch (err) {
      toast.error(extractApiError(err, 'Login gagal. Periksa email dan password Anda.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#ECEFF4] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white border border-[#E5E7EB] rounded-sm p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 rounded-sm bg-[#13462E] text-white font-heritage text-xl font-semibold flex items-center justify-center mx-auto">
            P
          </div>
          <h1 className="font-heritage text-2xl font-semibold text-[#13462E]">
            Login Panel Panitia
          </h1>
          <p className="text-xs text-[#5C5F60]">
            Panyeppen Heritage — Official Milad Store
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Email Admin</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@panyeppen.com"
              className="w-full rounded-sm border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#13462E]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-sm border border-[#E5E7EB] px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#13462E]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-sm bg-[#C9A24D] border border-[#C9A24D] text-[#191C1E] font-semibold text-sm hover:bg-[#FFEFD4] disabled:opacity-50 transition-colors"
          >
            <Lock className="w-4 h-4" />
            <span>{loading ? 'Memproses...' : 'Masuk ke Dashboard'}</span>
          </button>
        </form>

        {import.meta.env.DEV && (
          <div className="bg-[#F4F5F7] border border-[#E5E7EB] rounded-sm p-3.5 text-[11px] text-[#5C5F60] space-y-1">
            <div className="font-semibold text-[#13462E]">Akun Demo Seeder (Password: Password123!):</div>
            <div>Super Admin: <code className="text-[#191C1E]">superadmin@panyeppen.com</code></div>
            <div>Admin Produk: <code className="text-[#191C1E]">produk@panyeppen.com</code></div>
            <div>Admin Pesanan: <code className="text-[#191C1E]">pesanan@panyeppen.com</code></div>
            <div>Admin Keuangan: <code className="text-[#191C1E]">keuangan@panyeppen.com</code></div>
          </div>
        )}

        <div className="text-center">
          <Link to="/" className="text-xs font-semibold text-[#13462E] hover:underline">
            &larr; Kembali ke Toko
          </Link>
        </div>
      </div>
    </div>
  );
}
