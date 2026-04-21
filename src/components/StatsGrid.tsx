import React from 'react';
import { Users, UserPlus, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';
import type { DashboardStats } from '../types';

interface StatsGridProps {
  stats: DashboardStats;
}

export default function StatsGrid({ stats }: StatsGridProps) {
  const items = [
    { label: 'Total Customers', value: stats.total, icon: Users, color: 'text-indigo-600', trend: '+12.5% vs last week', trendColor: 'text-emerald-500' },
    { label: 'New Leads', value: stats.new, icon: UserPlus, color: 'text-indigo-600', trend: 'Holter Launch Event', trendColor: 'text-indigo-500' },
    { label: 'Converted', value: stats.converted, icon: CheckCircle, color: 'text-indigo-600', progress: 64 },
    { label: 'Lost', value: stats.lost, icon: XCircle, color: 'text-indigo-600', trend: '-2.1% improvement', trendColor: 'text-rose-500' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {items.map((item, index) => (
        <motion.div
          key={item.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="sleek-card sleek-card-hover p-5"
        >
          <p className="text-[10px] text-gray-500 uppercase tracking-wider font-bold mb-1">{item.label}</p>
          <h3 className="text-2xl font-bold text-gray-900">{item.value.toLocaleString()}</h3>
          
          {item.progress !== undefined ? (
            <div className="mt-4 w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
              <div 
                className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                style={{ width: `${item.progress}%` }} 
              />
            </div>
          ) : (
            <div className={cn("mt-2 flex items-center text-[10px] font-bold uppercase tracking-tight", item.trendColor)}>
              {item.trend}
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}
