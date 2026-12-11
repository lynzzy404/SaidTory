import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { PageId } from '../../types/inventory';
import { getRequiredRoleLabel } from '../../utils/rbac';
import { useApp } from '../../context/AppContext';

export function AccessDenied({ page }: { page: PageId }) {
  const { currentUser, navigate } = useApp();
  const requiredRole = getRequiredRoleLabel(page);

  return (
    <div className="bg-white rounded-2xl p-8 sm:p-12 text-center max-w-xl mx-auto my-8 shadow-[0_2px_10px_rgba(8,8,4,0.03)]">
      <div className="w-14 h-14 rounded-2xl bg-[#fff2f2] text-[#fb3b3b] flex items-center justify-center mx-auto">
        <ShieldAlert className="w-7 h-7" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-[#080804]">Akses Dibatasi</h2>
      <p className="mt-2 text-sm text-[#a6a6a5] leading-relaxed">
        Anda saat ini masuk sebagai{' '}
        <span className="font-semibold text-[#080804]">{currentUser?.roleLabel}</span>. Halaman ini
        hanya dapat diakses oleh{' '}
        <span className="font-semibold text-[#080804]">{requiredRole}</span>.
      </p>
      <button
        type="button"
        onClick={() => navigate('dashboard')}
        className="mt-6 inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#080804] text-white text-sm font-semibold hover:bg-[#2d2d2d] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 text-[#e4f468]" />
        Kembali ke Dashboard
      </button>
    </div>
  );
}

