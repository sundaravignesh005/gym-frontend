'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Target,
  Plus,
  Search,
  Phone,
  Mail,
  MessageSquare,
  UserPlus,
  Calendar,
  Trash2,
  Edit,
  X,
} from 'lucide-react';
import {
  useGetCrmLeadsQuery,
  useGetCrmStatsQuery,
  useCreateCrmLeadMutation,
  useUpdateCrmLeadMutation,
  useAddLeadCommunicationMutation,
  useDeleteCrmLeadMutation,
  useGetStaffQuery,
} from '@/store/features/gym/gymExtensionApi';
import { useGetMembershipPlansQuery } from '@/store/features/gym/gymApi';

const STAGES = [
  { key: 'NEW_LEAD', label: 'New Lead', color: 'bg-white/5 text-gray-300' },
  { key: 'CONTACTED', label: 'Contacted', color: 'bg-[#84cc16]/20 text-[#84cc16]' },
  { key: 'INTERESTED', label: 'Interested', color: 'bg-indigo-100 text-[#84cc16]' },
  { key: 'FOLLOW_UP', label: 'Follow-up', color: 'bg-amber-500/10 text-amber-400 border border-amber-500/20' },
  { key: 'TRIAL_SCHEDULED', label: 'Trial Scheduled', color: 'bg-purple-100 text-purple-700' },
  { key: 'CONVERTED', label: 'Converted', color: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
  { key: 'LOST', label: 'Lost', color: 'bg-rose-500/10 text-rose-400 border border-rose-500/20' },
];

const SOURCES = ['WALK_IN', 'WEBSITE', 'INSTAGRAM', 'FACEBOOK', 'REFERRAL', 'GOOGLE_ADS', 'PHONE_CALL', 'OTHER'];

export default function CrmPage() {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingLead, setEditingLead] = useState<any>(null);
  const [commLead, setCommLead] = useState<any>(null);
  const [commForm, setCommForm] = useState({ channel: 'CALL', summary: '', nextFollowUpDate: '' });

  const { data: leadsData, isLoading } = useGetCrmLeadsQuery({
    search: search || undefined,
    stage: stageFilter || undefined,
  });
  const { data: statsData } = useGetCrmStatsQuery();
  const { data: plansData } = useGetMembershipPlansQuery();
  const { data: staffData } = useGetStaffQuery();

  const [createLead, { isLoading: isCreating }] = useCreateCrmLeadMutation();
  const [updateLead, { isLoading: isUpdating }] = useUpdateCrmLeadMutation();
  const [addComm, { isLoading: isLogging }] = useAddLeadCommunicationMutation();
  const [deleteLead] = useDeleteCrmLeadMutation();

  const leads = leadsData?.data || [];
  const stats = statsData?.data || {};
  const plans = plansData?.data || [];
  const staffList = staffData?.data || [];

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    interestedPlan: '',
    source: 'WALK_IN',
    stage: 'NEW_LEAD',
    assignedTo: '',
    followUpDate: '',
    notes: '',
  });

  const resetForm = () => {
    setForm({
      fullName: '',
      phone: '',
      email: '',
      interestedPlan: '',
      source: 'WALK_IN',
      stage: 'NEW_LEAD',
      assignedTo: '',
      followUpDate: '',
      notes: '',
    });
    setEditingLead(null);
  };

  const openEdit = (lead: any) => {
    setEditingLead(lead);
    setForm({
      fullName: lead.fullName || '',
      phone: lead.phone || '',
      email: lead.email || '',
      interestedPlan: lead.interestedPlan?._id || lead.interestedPlan || '',
      source: lead.source || 'WALK_IN',
      stage: lead.stage || 'NEW_LEAD',
      assignedTo: lead.assignedTo?._id || lead.assignedTo || '',
      followUpDate: lead.followUpDate ? new Date(lead.followUpDate).toISOString().split('T')[0] : '',
      notes: lead.notes || '',
    });
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      fullName: form.fullName,
      phone: form.phone,
      email: form.email || undefined,
      source: form.source,
      stage: form.stage,
      notes: form.notes || undefined,
    };
    if (form.interestedPlan) payload.interestedPlan = form.interestedPlan;
    if (form.assignedTo) payload.assignedTo = form.assignedTo;
    if (form.followUpDate) payload.followUpDate = form.followUpDate;

    try {
      if (editingLead) {
        await updateLead({ id: editingLead._id, data: payload }).unwrap();
      } else {
        await createLead(payload).unwrap();
      }
      setShowModal(false);
      resetForm();
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to save lead');
    }
  };

  const handleLogComm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commLead) return;
    try {
      const updated = await addComm({ id: commLead._id, data: commForm }).unwrap();
      setCommLead(updated.data);
      setCommForm({ channel: 'CALL', summary: '', nextFollowUpDate: '' });
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to log communication');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete lead "${name}"?`)) return;
    try {
      await deleteLead(id).unwrap();
    } catch (err: any) {
      alert(err?.data?.message || 'Failed to delete lead');
    }
  };

  const getStageBadge = (stageKey: string) =>
    STAGES.find((s) => s.key === stageKey) || { label: stageKey, color: 'bg-white/5 text-gray-300' };

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-sm">
              <Target className="h-5 w-5" />
            </span>
            CRM &amp; Lead Pipeline
          </h1>
          <p className="erp-page-subtitle">
            Capture prospects, log follow-ups, and convert leads to members in one click
          </p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="erp-btn-primary"
        >
          <Plus className="h-4 w-4" />
          New Lead
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="erp-kpi-card">
          <p className="erp-label">Total Leads</p>
          <p className="text-3xl font-extrabold text-white tabular-nums">{stats.totalLeads || 0}</p>
        </div>
        <div className="erp-kpi-card">
          <p className="erp-label">Converted</p>
          <p className="text-3xl font-extrabold text-emerald-600 tabular-nums">{stats.convertedLeads || 0}</p>
        </div>
        <div className="erp-kpi-card">
          <p className="erp-label">Conversion Rate</p>
          <p className="text-3xl font-extrabold text-[#84cc16] tabular-nums">{stats.conversionRate || 0}%</p>
        </div>
        <div className="erp-kpi-card">
          <p className="erp-label">Follow-ups Due</p>
          <p className="text-3xl font-extrabold text-amber-600 tabular-nums">{stats.dueFollowUps || 0}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="erp-card p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, email, or lead code..."
            className="erp-input pl-10"
          />
        </div>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value)}
          className="erp-select"
        >
          <option value="">All Stages</option>
          {STAGES.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="erp-table-wrap">
        {isLoading ? (
          <div className="p-12 text-center text-gray-500 text-sm">Loading leads...</div>
        ) : leads.length === 0 ? (
          <div className="p-12 text-center text-gray-500 text-sm">
            No leads found. Click &quot;New Lead&quot; to capture a prospect.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="erp-table">
              <thead>
                <tr>
                  <th>Lead</th>
                  <th>Contact</th>
                  <th>Interested Plan</th>
                  <th>Source / Assigned</th>
                  <th>Follow-up</th>
                  <th>Stage</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((lead: any) => {
                  const stageBadge = getStageBadge(lead.stage);
                  return (
                    <tr key={lead._id}>
                      <td>
                        <p className="font-bold text-white">{lead.fullName}</p>
                        <p className="font-mono text-xs text-gray-500">{lead.leadCode}</p>
                      </td>
                      <td className="space-y-0.5">
                        <p className="flex items-center gap-1.5 text-gray-300 font-medium">
                          <Phone className="h-3.5 w-3.5 text-gray-500" />
                          {lead.phone}
                        </p>
                        {lead.email && (
                          <p className="flex items-center gap-1.5 text-xs text-gray-500">
                            <Mail className="h-3.5 w-3.5 text-gray-500" />
                            {lead.email}
                          </p>
                        )}
                      </td>
                      <td>
                        {lead.interestedPlan?.planName || <span className="text-gray-500">Not specified</span>}
                      </td>
                      <td>
                        <p className="text-xs font-semibold text-gray-300">{lead.source?.replace(/_/g, ' ')}</p>
                        <p className="text-xs text-gray-500">
                          {lead.assignedTo
                            ? `${lead.assignedTo.firstName} ${lead.assignedTo.lastName}`
                            : 'Unassigned'}
                        </p>
                      </td>
                      <td className="text-xs text-gray-400">
                        {lead.followUpDate ? (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-gray-500" />
                            {new Date(lead.followUpDate).toLocaleDateString()}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${stageBadge.color}`}>
                          {stageBadge.label}
                        </span>
                      </td>
                      <td className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {lead.stage !== 'CONVERTED' && (
                            <button
                              onClick={() => router.push(`/members/new?leadId=${lead._id}`)}
                              className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 shadow-sm"
                              title="Convert Lead to Member"
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              Convert
                            </button>
                          )}
                          <button
                            onClick={() => setCommLead(lead)}
                            className="rounded-xl border border-white/10 p-1.5 text-gray-400 hover:bg-white/5"
                            title="Communication History"
                          >
                            <MessageSquare className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => openEdit(lead)}
                            className="rounded-xl border border-white/10 p-1.5 text-[#84cc16] hover:bg-[#84cc16]/10"
                            title="Edit Lead"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(lead._id, lead.fullName)}
                            className="rounded-xl border border-white/10 p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Delete Lead"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-white">
                {editingLead ? 'Edit Lead' : 'Create New Lead'}
              </h2>
              <button onClick={() => setShowModal(false)} className="rounded-lg p-1 hover:bg-white/5">
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="erp-label">Full Name *</label>
                  <input type="text" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="erp-input" />
                </div>
                <div>
                  <label className="erp-label">Phone *</label>
                  <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="erp-input" />
                </div>
                <div>
                  <label className="erp-label">Email</label>
                  <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="erp-input" />
                </div>
                <div>
                  <label className="erp-label">Interested Plan</label>
                  <select value={form.interestedPlan} onChange={(e) => setForm({ ...form, interestedPlan: e.target.value })} className="erp-select w-full">
                    <option value="">Select Plan</option>
                    {plans.filter((p: any) => p.isActive).map((p: any) => (
                      <option key={p._id} value={p._id}>{p.planName} (₹{p.price})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="erp-label">Lead Source</label>
                  <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} className="erp-select w-full">
                    {SOURCES.map((s) => (
                      <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="erp-label">Stage</label>
                  <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })} className="erp-select w-full">
                    {STAGES.map((s) => (
                      <option key={s.key} value={s.key}>{s.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="erp-label">Assign to Staff</label>
                  <select value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} className="erp-select w-full">
                    <option value="">Unassigned</option>
                    {staffList.map((s: any) => (
                      <option key={s._id} value={s._id}>{s.firstName} {s.lastName} ({s.designation})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="erp-label">Follow-up Date</label>
                  <input type="date" value={form.followUpDate} onChange={(e) => setForm({ ...form, followUpDate: e.target.value })} className="erp-input" />
                </div>
              </div>
              <div>
                <label className="erp-label">Notes</label>
                <textarea rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="erp-input" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="erp-btn-secondary">Cancel</button>
                <button type="submit" disabled={isCreating || isUpdating} className="erp-btn-primary">
                  {isCreating || isUpdating ? 'Saving...' : 'Save Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Communication History Modal */}
      {commLead && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-lg p-6 max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">{commLead.fullName} — History</h2>
                <p className="text-xs text-gray-500 font-mono">{commLead.leadCode} • {commLead.phone}</p>
              </div>
              <button onClick={() => setCommLead(null)} className="rounded-lg p-1 hover:bg-white/5">
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleLogComm} className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <select value={commForm.channel} onChange={(e) => setCommForm({ ...commForm, channel: e.target.value })} className="erp-select">
                  <option value="CALL">Phone Call</option>
                  <option value="WHATSAPP">WhatsApp</option>
                  <option value="EMAIL">Email</option>
                  <option value="WALK_IN">Walk-in</option>
                  <option value="SMS">SMS</option>
                  <option value="NOTE">Note</option>
                </select>
                <input type="date" value={commForm.nextFollowUpDate} onChange={(e) => setCommForm({ ...commForm, nextFollowUpDate: e.target.value })} className="erp-input" />
              </div>
              <textarea required rows={2} placeholder="Log conversation summary..." value={commForm.summary} onChange={(e) => setCommForm({ ...commForm, summary: e.target.value })} className="erp-input" />
              <button type="submit" disabled={isLogging} className="erp-btn-primary text-xs px-3.5 py-2">
                {isLogging ? 'Logging...' : 'Add Log Entry'}
              </button>
            </form>

            <div className="space-y-2.5 max-h-64 overflow-y-auto">
              {(commLead.communicationHistory || []).length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">No communication history yet.</p>
              ) : (
                [...commLead.communicationHistory].reverse().map((item: any, idx: number) => (
                  <div key={idx} className="rounded-xl border border-white/10 p-3 text-sm">
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span className="font-bold text-[#84cc16]">{item.channel}</span>
                      <span>{new Date(item.date).toLocaleString()}</span>
                    </div>
                    <p className="text-gray-200 mt-1">{item.summary}</p>
                    {item.loggedByName && <p className="text-[11px] text-gray-500 mt-1">By: {item.loggedByName}</p>}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
