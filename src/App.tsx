import React, { useState, useEffect, useMemo } from 'react';
import { Search, Plus, Filter, Download, ArrowUpRight, Loader2, BarChart3, FileUp, Settings } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import Sidebar from './components/Sidebar';
import StatsGrid from './components/StatsGrid';
import CustomerTable from './components/CustomerTable';
import CustomerModal from './components/CustomerModal';
import InteractionModal from './components/InteractionModal';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { Customer, DashboardStats } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [stats, setStats] = useState<DashboardStats>({ total: 0, new: 0, contacted: 0, converted: 0, lost: 0 });
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [isInteractionModalOpen, setIsInteractionModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | undefined>(undefined);

  const fetchData = async () => {
    try {
      const [customersRes, statsRes] = await Promise.all([
        fetch('/api/customers'),
        fetch('/api/stats')
      ]);

      if (!customersRes.ok || !statsRes.ok) {
        throw new Error('API server error');
      }

      const customersData = await customersRes.json();
      const statsData = await statsRes.json();
      
      setCustomers(Array.isArray(customersData) ? customersData : []);
      setStats(statsData);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error('Failed to sync with database');
      setCustomers([]); // Fallback to empty array to prevent crashes
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredCustomers = useMemo(() => {
    return customers.filter(c => 
      c.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery) ||
      (c.email && c.email.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  }, [customers, searchQuery]);

  const chartData = useMemo(() => [
    { name: 'New', value: stats.new, color: '#6366f1' },
    { name: 'Contacted', value: stats.contacted, color: '#f59e0b' },
    { name: 'Converted', value: stats.converted, color: '#10b981' },
    { name: 'Lost', value: stats.lost, color: '#f43f5e' },
  ], [stats]);

  const handleCustomerSubmit = async (formData: any) => {
    try {
      const method = selectedCustomer ? 'PUT' : 'POST';
      const url = selectedCustomer ? `/api/customers/${selectedCustomer.id}` : '/api/customers';
      
      const payload = {
        ...formData,
        age: formData.age ? parseInt(formData.age) : undefined
      };

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to save');
      }

      toast.success(selectedCustomer ? 'Customer updated' : 'Customer added');
      setIsCustomerModalOpen(false);
      fetchData();
    } catch (error: any) {
      toast.error(error.message);
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;
    try {
      await fetch(`/api/customers/${id}`, { method: 'DELETE' });
      toast.success('Customer deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    const promise = fetch('/api/import', {
      method: 'POST',
      body: formData
    });

    toast.promise(promise, {
      loading: 'Importing customers from Excel...',
      success: async (res) => {
        const data = await res.json();
        fetchData();
        return `Imported ${data.success} customers. ${data.duplicates} duplicates skipped.`;
      },
      error: 'Import failed'
    });
  };

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
          <p className="text-slate-500 font-medium">Initializing CRM...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-main flex overflow-hidden h-screen">
      <Toaster position="top-right" richColors />
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 ml-64 flex flex-col min-w-0 overflow-hidden h-full">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 shrink-0">
          <div className="relative w-96">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
              <Search className="w-4 h-4" />
            </span>
            <input 
              type="text" 
              placeholder="Search medical attendees..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none"
            />
          </div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => {
                setSelectedCustomer(undefined);
                setIsCustomerModalOpen(true);
              }}
              className="btn-primary"
            >
              + Add Customer
            </button>
            <div className="w-px h-6 bg-gray-200" />
            <button className="text-gray-500 hover:text-indigo-600 transition-colors">
              <Settings size={20} />
            </button>
          </div>
        </header>

        <div className="flex-1 p-8 overflow-y-auto flex flex-col gap-6">
          <div className="mb-2">
            <h1 className="text-2xl font-bold text-gray-900 capitalize tracking-tight">{activeTab}</h1>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-widest mt-1">Holter ECG Launch Event Tracking</p>
          </div>

          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <StatsGrid stats={stats} />
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 min-h-[400px]">
                <div className="lg:col-span-2 sleek-card p-6 flex flex-col overflow-hidden">
                  <div className="flex items-center justify-between mb-8">
                    <h4 className="font-bold text-gray-700">Lead Acquisition</h4>
                    <BarChart3 className="text-gray-400" size={18} />
                  </div>
                  <div className="flex-1 min-h-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 10, fontWeight: 600}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 10, fontWeight: 600}} />
                        <Tooltip 
                          contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                          cursor={{ fill: '#f9fafb' }}
                        />
                        <Bar dataKey="value" radius={[4, 4, 0, 0]} barSize={32}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="sleek-card p-6 flex flex-col gap-6">
                  <h4 className="font-bold text-gray-700">Quick Actions</h4>
                  <div className="flex-1 space-y-4">
                    <label className="flex items-center gap-3 p-4 rounded-xl border border-dashed border-gray-200 hover:border-indigo-400 hover:bg-indigo-50/50 cursor-pointer transition-all group">
                      <div className="w-10 h-10 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                        <Download size={20} />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-gray-700 group-hover:text-indigo-700 transition-colors">Import Excel</p>
                        <p className="text-[10px] text-gray-400 uppercase tracking-tight">Bulk upload attendees</p>
                      </div>
                      <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} className="hidden" />
                    </label>
                    
                    <div className="p-5 rounded-xl bg-slate-900 text-white relative overflow-hidden group">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform" />
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Campaign Progress</p>
                      <p className="text-xl font-bold mt-1">Holter ECG V1</p>
                      <div className="mt-4 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full w-3/4" />
                      </div>
                      <div className="mt-4 flex justify-between items-center text-[10px] font-bold uppercase tracking-tight">
                        <span className="text-slate-400">75% of target</span>
                        <ArrowUpRight size={14} className="text-indigo-400" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-gray-700">Recent Attendees</h4>
                  <button onClick={() => setActiveTab('customers')} className="text-xs font-bold text-indigo-600 hover:underline">View All Customers</button>
                </div>
                <CustomerTable 
                  customers={filteredCustomers.slice(0, 5)} 
                  onEdit={(c) => { setSelectedCustomer(c); setIsCustomerModalOpen(true); }}
                  onDelete={handleDeleteCustomer}
                  onViewInteractions={(c) => { setSelectedCustomer(c); setIsInteractionModalOpen(true); }}
                />
              </div>
            </div>
          )}

          {activeTab === 'customers' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-4">
              <div className="flex items-center justify-between bg-white px-6 py-3 rounded-xl border border-gray-100 shadow-sm">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">{filteredCustomers.length} Total</span>
                  <div className="h-4 w-px bg-gray-100" />
                  <button className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-widest hover:text-indigo-600 transition-colors">
                    <Filter size={14} />
                    Filter
                  </button>
                </div>
                <button className="flex items-center gap-2 text-xs font-bold text-gray-500 uppercase tracking-widest hover:text-indigo-600 transition-colors">
                  <Download size={14} />
                  Export
                </button>
              </div>
              
              <CustomerTable 
                customers={filteredCustomers} 
                onEdit={(c) => { setSelectedCustomer(c); setIsCustomerModalOpen(true); }}
                onDelete={handleDeleteCustomer}
                onViewInteractions={(c) => { setSelectedCustomer(c); setIsInteractionModalOpen(true); }}
              />
            </div>
          )}

          {activeTab === 'import' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col items-center justify-center py-20 text-center">
              <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-6">
                <FileUp size={32} />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Import from Excel</h2>
              <p className="text-sm text-gray-500 mb-8 max-w-sm">
                Upload your .xlsx file with customer details. Supported columns: full_name, phone, email.
              </p>
              
              <label className="px-10 py-8 border-2 border-dashed border-gray-200 hover:border-indigo-400 hover:bg-gray-50 rounded-2xl cursor-pointer transition-all flex flex-col items-center group">
                <Plus className="text-gray-300 group-hover:text-indigo-500 mb-2 transition-colors" size={24} />
                <span className="font-bold text-gray-700 text-sm">Choose File</span>
                <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          )}

          {activeTab === 'reports' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 h-96 flex flex-col items-center justify-center gap-4 border-2 border-dashed border-gray-100 rounded-2xl">
              <BarChart3 className="text-gray-200" size={48} />
              <p className="text-gray-400 font-medium italic">Advanced reporting features are coming soon...</p>
            </div>
          )}
        </div>
      </main>

      <CustomerModal 
        isOpen={isCustomerModalOpen} 
        onClose={() => setIsCustomerModalOpen(false)}
        onSubmit={handleCustomerSubmit}
        customer={selectedCustomer}
      />

      <InteractionModal 
        isOpen={isInteractionModalOpen}
        onClose={() => setIsInteractionModalOpen(false)}
        customer={selectedCustomer || null}
        onUpdate={fetchData}
      />
    </div>
  );
}
