import React, { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  iconBg?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  delay?: number;
}

function useCountUp(target: number, duration = 900, delay = 0): number {
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const timeout = setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setCurrent(Math.round(eased * target));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, delay);
    return () => clearTimeout(timeout);
  }, [target, duration, delay]);
  return current;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  iconBg = 'bg-blue-50',
  trend,
  trendValue,
  delay = 0,
}) => {
  const numericValue = typeof value === 'number' ? value : parseFloat(String(value).replace(/[^0-9.]/g, ''));
  const prefix = typeof value === 'string' ? (value.startsWith('₹') ? '₹' : '') : '';
  const suffix = typeof value === 'string' ? (value.endsWith(' KM') ? ' KM' : value.endsWith(' L') ? ' L' : '') : '';
  const animatedNum = useCountUp(isNaN(numericValue) ? 0 : numericValue, 900, delay);
  const displayValue = typeof value === 'string' && value.includes(',')
    ? `${prefix}${animatedNum.toLocaleString('en-IN')}${suffix}`
    : typeof value === 'number'
    ? animatedNum
    : value;

  return (
    <div
      className="bg-white rounded-xl border border-slate-100 shadow-sm p-5 flex flex-col gap-3 hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 animate-fade-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex items-start justify-between">
        <div className={clsx('w-11 h-11 rounded-xl flex items-center justify-center', iconBg)}>
          {icon}
        </div>
        {trendValue && (
          <span className={clsx(
            'text-xs font-medium px-2 py-0.5 rounded-full',
            trend === 'up' ? 'bg-emerald-50 text-emerald-600' :
            trend === 'down' ? 'bg-red-50 text-red-600' :
            'bg-slate-100 text-slate-500'
          )}>
            {trendValue}
          </span>
        )}
      </div>
      <div>
        <p className="text-[13px] text-slate-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-slate-800 mt-0.5 leading-tight">
          {displayValue}
        </p>
        {subtitle && (
          <p className="text-[12px] text-slate-400 mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
};

interface StatRowProps {
  label: string;
  value: string;
  valueClass?: string;
}
export const StatRow: React.FC<StatRowProps> = ({ label, value, valueClass }) => (
  <div className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0">
    <span className="text-sm text-slate-500">{label}</span>
    <span className={clsx('text-sm font-semibold', valueClass || 'text-slate-800')}>{value}</span>
  </div>
);
