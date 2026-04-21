import React, { useState, useEffect } from 'react';
import { X, MessageSquare, Calendar, Trash2 } from 'lucide-react';
import type { Customer, Interaction } from '../types';
import { toast } from 'sonner';

interface InteractionModalProps {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer | null;
  onUpdate: () => void;
}

export default function InteractionModal({ isOpen, onClose, customer, onUpdate }: InteractionModalProps) {
  const [type, setType] = useState('call');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !customer) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/interactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: customer.id,
          type,
          content
        }),
      });

      if (!res.ok) throw new Error('Failed to add interaction');

      toast.success('Interaction recorded');
      setContent('');
      onUpdate();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200 flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Interaction Log</h2>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{customer.full_name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-white rounded-md transition-colors text-gray-400 hover:text-gray-600 shadow-sm border border-gray-100">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          <form onSubmit={handleSubmit} className="space-y-4 bg-gray-50 p-5 rounded-xl border border-gray-100">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Type</label>
                <select 
                  className="input-field bg-white"
                  value={type}
                  onChange={e => setType(e.target.value)}
                >
                  <option value="call">Call</option>
                  <option value="meeting">Meeting</option>
                  <option value="email">Email</option>
                  <option value="presentation">Presentation</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Content</label>
              <textarea 
                required
                className="input-field bg-white min-h-[80px]"
                value={content}
                onChange={e => setContent(e.target.value)}
                placeholder="What did you discuss?"
              />
            </div>
            <button 
              type="submit" 
              disabled={submitting}
              className="btn-primary w-full disabled:opacity-50"
            >
              {submitting ? 'Adding...' : 'Log Interaction'}
            </button>
          </form>

          <div className="space-y-4">
            <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
              <Calendar className="text-indigo-500" size={14} />
              Recent History
            </h3>
            {customer.interactions && customer.interactions.length > 0 ? (
              <div className="space-y-3">
                {customer.interactions.map((interaction) => (
                  <div key={interaction.id} className="p-4 rounded-xl border border-gray-100 flex gap-4 hover:border-indigo-100/50 transition-colors bg-white">
                    <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 flex-shrink-0">
                      <MessageSquare size={14} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                          {interaction.type}
                        </span>
                        <span className="text-[10px] text-gray-400 font-medium">
                          {new Date(interaction.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="mt-2 text-gray-700 text-sm whitespace-pre-wrap leading-relaxed">{interaction.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400 italic text-sm bg-gray-50 rounded-xl border border-dashed border-gray-200">
                No interactions logged yet for this customer.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
