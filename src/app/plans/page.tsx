'use client';

import { useState } from 'react';
import {
  useGetMembershipPlansQuery,
  useCreateMembershipPlanMutation,
  useUpdateMembershipPlanMutation,
  useDeleteMembershipPlanMutation,
} from '@/store/features/gym/gymApi';
import { CreditCard, Plus, Edit, Trash2, Search, X, Check } from 'lucide-react';

export default function PlansPage() {
  const [showModal, setShowModal] = useState(false);
  const [editingPlan, setEditingPlan] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const { data: plansData, isLoading } = useGetMembershipPlansQuery();
  const [createPlan, { isLoading: isCreating }] = useCreateMembershipPlanMutation();
  const [updatePlan, { isLoading: isUpdating }] = useUpdateMembershipPlanMutation();
  const [deletePlan] = useDeleteMembershipPlanMutation();

  const plans = plansData?.data || [];
  const filteredPlans = plans.filter((p: any) =>
    p.planName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.planCode?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const [formData, setFormData] = useState({
    planName: '', duration: '3', durationUnit: 'MONTHS', price: '', registrationFee: '0',
    discountEligible: true, benefits: '', description: '', status: 'ACTIVE',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {
        planName: formData.planName,
        duration: { value: Number(formData.duration), unit: formData.durationUnit as 'DAYS' | 'MONTHS' | 'YEARS' },
        price: Number(formData.price),
        registrationFee: Number(formData.registrationFee) || 0,
        discountEligible: formData.discountEligible,
        description: formData.description,
        benefits: formData.benefits ? formData.benefits.split(',').map((b) => b.trim()).filter(Boolean) : [],
        isActive: formData.status === 'ACTIVE',
      };
      if (editingPlan) await updatePlan({ id: editingPlan._id, data: payload }).unwrap();
      else await createPlan(payload).unwrap();
      setShowModal(false);
      resetForm();
    } catch (error: any) { alert(error?.data?.message || 'Failed to save plan'); }
  };

  const resetForm = () => {
    setFormData({
      planName: '', duration: '3', durationUnit: 'MONTHS', price: '', registrationFee: '0',
      discountEligible: true, benefits: '', description: '', status: 'ACTIVE',
    });
    setEditingPlan(null);
  };

  const handleEdit = (plan: any) => {
    setEditingPlan(plan);
    setFormData({
      planName: plan.planName, duration: String(plan.duration?.value || 1),
      durationUnit: plan.duration?.unit || 'MONTHS', price: String(plan.price),
      registrationFee: String(plan.registrationFee || 0), discountEligible: plan.discountEligible !== false,
      benefits: Array.isArray(plan.benefits) ? plan.benefits.join(', ') : (plan.benefits || ''),
      description: plan.description || '', status: plan.isActive ? 'ACTIVE' : 'INACTIVE',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deactivate this membership plan?')) return;
    try { await deletePlan(id).unwrap(); } catch (error: any) { alert(error?.data?.message || 'Failed'); }
  };

  if (isLoading) return <div className="p-6 text-gray-500">Loading plans...</div>;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-sm">
              <CreditCard className="h-5 w-5" />
            </span>
            Membership Plans
          </h1>
          <p className="erp-page-subtitle">Configure 3-month, 6-month, 1-year, or custom membership tiers</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="erp-btn-primary">
          <Plus className="w-4 h-4" />
          Add Plan
        </button>
      </div>

      <div className="erp-card p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
          <input type="text" placeholder="Search plans..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="erp-input pl-10" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPlans.map((plan: any) => (
          <div key={plan._id} className="erp-card-hover overflow-hidden flex flex-col justify-between">
            <div className="h-1.5 bg-gradient-to-r from-[#84cc16] to-emerald-500" />
            <div className="p-6 space-y-4 flex-1 flex flex-col">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-extrabold text-white">{plan.planName}</h3>
                  <p className="font-mono text-xs text-gray-500 mt-0.5">
                    {plan.planCode} • {plan.duration?.value} {plan.duration?.unit}
                  </p>
                </div>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${plan.isActive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-white/5 text-gray-300'}`}>
                  {plan.isActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>

              <div>
                <p className="text-3xl font-extrabold text-[#84cc16] tabular-nums">₹{Number(plan.price).toLocaleString('en-IN')}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Registration Fee: ₹{plan.registrationFee || 0} • {plan.discountEligible !== false ? 'Discount Eligible' : 'Fixed Price'}
                </p>
              </div>

              {plan.description && <p className="text-sm text-gray-400">{plan.description}</p>}

              {Array.isArray(plan.benefits) && plan.benefits.length > 0 && (
                <div className="space-y-1.5 pt-1 flex-1">
                  {plan.benefits.map((b: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-gray-300">
                      <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      <span>{b}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 pt-3 border-t border-white/5 mt-auto">
                <button onClick={() => handleEdit(plan)} className="erp-btn-secondary flex-1 py-2 text-xs">
                  <Edit className="w-3.5 h-3.5" /> Edit Plan
                </button>
                {plan.isActive && (
                  <button onClick={() => handleDelete(plan._id)} className="rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-500/10 text-rose-400 border border-rose-500/20 px-3 py-2 text-xs" title="Deactivate">
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">{editingPlan ? 'Edit Plan' : 'Create Membership Plan'}</h2>
              <button onClick={() => setShowModal(false)}><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="erp-label">Plan Name *</label><input type="text" required value={formData.planName} onChange={(e) => setFormData({ ...formData, planName: e.target.value })} className="erp-input" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="erp-label">Duration *</label><input type="number" required min="1" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} className="erp-input" /></div>
                <div>
                  <label className="erp-label">Unit *</label>
                  <select value={formData.durationUnit} onChange={(e) => setFormData({ ...formData, durationUnit: e.target.value })} className="erp-select w-full">
                    <option value="DAYS">Days</option><option value="MONTHS">Months</option><option value="YEARS">Years</option>
                  </select>
                </div>
                <div><label className="erp-label">Price (₹) *</label><input type="number" required min="0" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Registration Fee (₹)</label><input type="number" min="0" value={formData.registrationFee} onChange={(e) => setFormData({ ...formData, registrationFee: e.target.value })} className="erp-input" /></div>
              </div>
              <div><label className="erp-label">Benefits (comma-separated)</label><input type="text" value={formData.benefits} onChange={(e) => setFormData({ ...formData, benefits: e.target.value })} className="erp-input" /></div>
              <div><label className="erp-label">Description</label><textarea rows={2} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="erp-input" /></div>
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" checked={formData.discountEligible} onChange={(e) => setFormData({ ...formData, discountEligible: e.target.checked })} className="rounded" />
                  Eligible for discounts
                </label>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="erp-select">
                  <option value="ACTIVE">Active</option><option value="INACTIVE">Inactive</option>
                </select>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="erp-btn-secondary">Cancel</button>
                <button type="submit" disabled={isCreating || isUpdating} className="erp-btn-primary">{isCreating || isUpdating ? 'Saving...' : 'Save Plan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
