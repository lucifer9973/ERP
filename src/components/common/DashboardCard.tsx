import { useIsMobile } from '@/hooks/useIsMobile';
import React from 'react';

function DashboardCard({ title, value }: { title: string; value: number }) {
  const isMobile = useIsMobile();
  return (
    <div className="rounded-xl border border-gray-300 bg-white p-2 md:p-4 text-left shadow-sm">
      <p className="text-base md:text-3xl font-bold  text-black">{value}</p>
      <p className="text-[10px] md:text-base font-medium md:font-semibold text-gray-800">{title}</p>
    </div>
  );
}

export default DashboardCard;
