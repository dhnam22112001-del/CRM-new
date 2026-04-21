import React from 'react';
import { MoreHorizontal, MessageSquare, Edit3, Trash2, Phone, Mail } from 'lucide-react';
import type { Customer } from '../types';
import { cn } from '../lib/utils';

interface CustomerTableProps {
  customers: Customer[];
  onEdit: (customer: Customer) => void;
  onDelete: (id: string) => void;
  onViewInteractions: (customer: Customer) => void;
}

export default function CustomerTable({ customers, onEdit, onDelete, onViewInteractions }: CustomerTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-indigo-50 text-indigo-600';
      case 'contacted': return 'bg-amber-50 text-amber-600';
      case 'converted': return 'bg-emerald-50 text-emerald-600';
      case 'lost': return 'bg-rose-50 text-rose-600';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="sleek-card overflow-hidden flex flex-col">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Customer Name</th>
              <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Contact Info</th>
              <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Status</th>
              <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Demographics</th>
              <th className="px-6 py-3 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {customers.map((customer) => (
              <tr key={customer.id} className="hover:bg-gray-50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-semibold text-gray-800">{customer.full_name}</span>
                    <span className="text-[10px] text-gray-400 uppercase tracking-tight mt-0.5">Added {new Date(customer.createdAt).toLocaleDateString()}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-col gap-0.5">
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <Phone size={12} className="text-gray-400" />
                      {customer.phone}
                    </div>
                    {customer.email && (
                      <div className="flex items-center gap-2 text-xs text-gray-600">
                        <Mail size={12} className="text-gray-400" />
                        {customer.email}
                      </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={cn("px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider", getStatusColor(customer.status))}>
                    {customer.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-xs text-gray-600">
                  <div className="flex flex-col">
                    <span className="font-medium text-gray-700">{customer.age ? `${customer.age} yrs` : 'N/A'}</span>
                    <span className="text-[10px] text-gray-400 uppercase">{customer.gender || 'Unknown'}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <button 
                      onClick={() => onViewInteractions(customer)}
                      className="p-1.5 hover:bg-indigo-50 text-gray-400 hover:text-indigo-600 rounded-md transition-all"
                      title="Interactions"
                    >
                      <MessageSquare size={16} />
                    </button>
                    <button 
                      onClick={() => onEdit(customer)}
                      className="p-1.5 hover:bg-gray-100 text-gray-400 hover:text-gray-800 rounded-md transition-all"
                      title="Edit"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button 
                      onClick={() => onDelete(customer.id)}
                      className="p-1.5 hover:bg-rose-50 text-gray-400 hover:text-rose-600 rounded-md transition-all"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {customers.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-gray-400 italic text-sm">
                  No customers found. Start by adding one or importing from Excel.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
