import { StockStatus } from '../../types/inventory';

export function StatusPill({ status }: { status: StockStatus }) {
  if (status === 'Tersedia') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#f7fcd2] text-[#8d9e07]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#8d9e07]" />
        Tersedia
      </span>
    );
  }
  if (status === 'Menipis') {
    return (
      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#fffcea] text-[#b77f00]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#fbb708]" />
        Menipis
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#fff2f2] text-[#fb3b3b]">
      <span className="w-1.5 h-1.5 rounded-full bg-[#fb3b3b]" />
      Habis
    </span>
  );
}

