'use client';

import { useState } from 'react';
import { useGetTrainersQuery, useCreateTrainerMutation, useGetMembersQuery } from '@/store/features/gym/gymApi';
import { useUpdateTrainerMutation, useDeleteTrainerMutation, useCreateTrainerLoginMutation } from '@/store/features/gym/gymExtensionApi';
import { Dumbbell, Plus, Search, Users, Mail, Phone, Edit, UserX, KeyRound, X } from 'lucide-react';

export default function TrainersPage() {
  const [showModal, setShowModal] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTrainer, setSelectedTrainer] = useState<any>(null);
  const [createdCreds, setCreatedCreds] = useState<{ email: string; temporaryPassword: string } | null>(null);

  const { data: trainersData, isLoading } = useGetTrainersQuery({});
  const { data: membersData } = useGetMembersQuery({});
  const [createTrainer, { isLoading: isCreating }] = useCreateTrainerMutation();
  const [updateTrainer, { isLoading: isUpdating }] = useUpdateTrainerMutation();
  const [deleteTrainer] = useDeleteTrainerMutation();
  const [createTrainerLogin] = useCreateTrainerLoginMutation();

  const trainers = trainersData?.data || [];
  const members = membersData?.data || [];

  const filteredTrainers = trainers.filter((t: any) => {
    const specText = Array.isArray(t.specialization) ? t.specialization.join(', ') : (t.specialization || '');
    return (
      t.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.trainerCode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      specText.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const [formData, setFormData] = useState({
    firstName: '', lastName: '', email: '', phone: '', qualification: '', specialization: '',
    experience: '', basicSalary: '', allowances: '', joiningDate: new Date().toISOString().split('T')[0],
    street: '', city: '', status: 'ACTIVE', createLogin: true,
  });

  const resetForm = () => {
    setFormData({
      firstName: '', lastName: '', email: '', phone: '', qualification: '', specialization: '',
      experience: '', basicSalary: '', allowances: '', joiningDate: new Date().toISOString().split('T')[0],
      street: '', city: '', status: 'ACTIVE', createLogin: true,
    });
    setEditingTrainer(null);
  };

  const openEdit = (t: any) => {
    setEditingTrainer(t);
    setFormData({
      firstName: t.firstName || '', lastName: t.lastName || '', email: t.email || '', phone: t.phone || '',
      qualification: t.qualification || '',
      specialization: Array.isArray(t.specialization) ? t.specialization.join(', ') : (t.specialization || ''),
      experience: t.experience ? String(t.experience) : '',
      basicSalary: String(t.basicSalary ?? t.salary ?? ''),
      allowances: String(t.allowances ?? ''),
      joiningDate: t.joiningDate ? new Date(t.joiningDate).toISOString().split('T')[0] : '',
      street: t.address?.street || '', city: t.address?.city || '', status: t.status || 'ACTIVE', createLogin: false,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: any = {
      firstName: formData.firstName, lastName: formData.lastName, email: formData.email, phone: formData.phone,
      qualification: formData.qualification || undefined, specialization: formData.specialization,
      experience: formData.experience ? Number(formData.experience) : undefined,
      basicSalary: Number(formData.basicSalary) || 0, allowances: Number(formData.allowances) || 0,
      salary: (Number(formData.basicSalary) || 0) + (Number(formData.allowances) || 0),
      joiningDate: formData.joiningDate || undefined,
      address: { street: formData.street, city: formData.city, country: 'India' },
      status: formData.status,
    };

    try {
      if (editingTrainer) {
        await updateTrainer({ id: editingTrainer._id, data: payload }).unwrap();
      } else {
        const res: any = await createTrainer({ ...payload, createLogin: formData.createLogin }).unwrap();
        if (res.data?.loginCredentials) setCreatedCreds(res.data.loginCredentials);
      }
      setShowModal(false);
      resetForm();
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to save trainer');
    }
  };

  const handleDeactivate = async (id: string, name: string) => {
    if (!confirm(`Deactivate trainer "${name}"?`)) return;
    try { await deleteTrainer(id).unwrap(); } catch (error: any) { alert(error?.data?.message || 'Failed'); }
  };

  const handleCreateLogin = async (id: string) => {
    try {
      const res = await createTrainerLogin({ id }).unwrap();
      setCreatedCreds({ email: res.data.user.email, temporaryPassword: res.data.temporaryPassword });
    } catch (error: any) { alert(error?.data?.message || 'Failed'); }
  };

  const getAssignedMembers = (trainerId: string) =>
    members.filter((m: any) => m.assignedTrainer === trainerId || m.assignedTrainer?._id === trainerId);

  if (isLoading) return <div className="p-6 text-gray-500">Loading trainers...</div>;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-sm">
              <Dumbbell className="h-5 w-5" />
            </span>
            Trainers Management
          </h1>
          <p className="erp-page-subtitle">Manage personal trainers, portal logins, compensation, and assigned members</p>
        </div>
        <button onClick={() => { resetForm(); setShowModal(true); }} className="erp-btn-primary">
          <Plus className="w-4 h-4" />
          Add Trainer
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="erp-kpi-card"><p className="erp-label">Total Trainers</p><p className="text-3xl font-extrabold text-white tabular-nums">{trainers.length}</p></div>
        <div className="erp-kpi-card"><p className="erp-label">Active Trainers</p><p className="text-3xl font-extrabold text-emerald-600 tabular-nums">{trainers.filter((t: any) => t.status === 'ACTIVE').length}</p></div>
        <div className="erp-kpi-card"><p className="erp-label">Assigned Members</p><p className="text-3xl font-extrabold text-[#84cc16] tabular-nums">{members.filter((m: any) => m.assignedTrainer).length}</p></div>
      </div>

      <div className="erp-card p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
          <input type="text" placeholder="Search trainers by name, code, or specialization..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="erp-input pl-10" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredTrainers.map((trainer: any) => {
          const assignedMembers = getAssignedMembers(trainer._id);
          const specList = Array.isArray(trainer.specialization) ? trainer.specialization.join(', ') : trainer.specialization;
          return (
            <div key={trainer._id} className="erp-card-hover overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-purple-500 to-blue-600" />
              <div className="p-5 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="cursor-pointer" onClick={() => setSelectedTrainer(trainer)}>
                    <h3 className="text-lg font-bold text-white hover:text-[#84cc16]">{trainer.firstName} {trainer.lastName}</h3>
                    <p className="font-mono text-xs text-gray-500">{trainer.trainerCode}</p>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${trainer.status === 'ACTIVE' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-white/5 text-gray-300'}`}>
                    {trainer.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-gray-400">
                  <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-gray-500" />{trainer.email}</p>
                  <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-gray-500" />{trainer.phone}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs bg-white/[0.02] border border-white/5 rounded-xl p-3">
                  <div><p className="text-gray-500">Experience</p><p className="font-bold text-white">{trainer.experience || 0} yrs</p></div>
                  <div><p className="text-gray-500">Salary</p><p className="font-bold text-white tabular-nums">₹{((trainer.basicSalary || trainer.salary || 0) + (trainer.allowances || 0)).toLocaleString('en-IN')}</p></div>
                  {specList && <div className="col-span-2"><p className="text-gray-500">Specialization</p><p className="font-semibold text-[#84cc16] truncate">{specList}</p></div>}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                  <button onClick={() => setSelectedTrainer(trainer)} className="inline-flex items-center gap-1.5 text-gray-300 hover:text-[#84cc16] font-semibold">
                    <Users className="w-4 h-4 text-[#84cc16]" />
                    {assignedMembers.length} Assigned
                  </button>
                  <div className="flex items-center gap-1.5">
                    {!trainer.user && (
                      <button onClick={() => handleCreateLogin(trainer._id)} className="rounded-xl bg-[#84cc16]/10 px-2.5 py-1.5 text-[#84cc16] hover:bg-[#84cc16]/20 inline-flex items-center gap-1 font-semibold">
                        <KeyRound className="w-3.5 h-3.5" /> Login
                      </button>
                    )}
                    <button onClick={() => openEdit(trainer)} className="rounded-xl border border-white/10 p-1.5 text-[#84cc16] hover:bg-[#84cc16]/10"><Edit className="w-3.5 h-3.5" /></button>
                    {trainer.status === 'ACTIVE' && (
                      <button onClick={() => handleDeactivate(trainer._id, `${trainer.firstName} ${trainer.lastName}`)} className="rounded-xl border border-white/10 p-1.5 text-rose-600 hover:bg-rose-50"><UserX className="w-3.5 h-3.5" /></button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">{editingTrainer ? 'Edit Trainer' : 'Add New Trainer'}</h2>
              <button onClick={() => setShowModal(false)}><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="erp-label">First Name *</label><input type="text" required value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Last Name *</label><input type="text" required value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Email *</label><input type="email" required value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Phone *</label><input type="tel" required value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Qualification</label><input type="text" value={formData.qualification} onChange={(e) => setFormData({ ...formData, qualification: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Specialization</label><input type="text" value={formData.specialization} onChange={(e) => setFormData({ ...formData, specialization: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Experience (Years)</label><input type="number" min="0" value={formData.experience} onChange={(e) => setFormData({ ...formData, experience: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Joining Date</label><input type="date" value={formData.joiningDate} onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Basic Salary (₹)</label><input type="number" min="0" value={formData.basicSalary} onChange={(e) => setFormData({ ...formData, basicSalary: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">Allowances (₹)</label><input type="number" min="0" value={formData.allowances} onChange={(e) => setFormData({ ...formData, allowances: e.target.value })} className="erp-input" /></div>
                <div><label className="erp-label">City</label><input type="text" value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} className="erp-input" /></div>
                <div>
                  <label className="erp-label">Status</label>
                  <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="erp-select w-full">
                    <option value="ACTIVE">Active</option><option value="ON_LEAVE">On Leave</option><option value="INACTIVE">Inactive</option>
                  </select>
                </div>
              </div>
              {!editingTrainer && (
                <label className="flex items-center gap-2 text-sm text-gray-300">
                  <input type="checkbox" checked={formData.createLogin} onChange={(e) => setFormData({ ...formData, createLogin: e.target.checked })} className="rounded" />
                  Automatically generate Trainer login account
                </label>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="erp-btn-secondary">Cancel</button>
                <button type="submit" disabled={isCreating || isUpdating} className="erp-btn-primary">{isCreating || isUpdating ? 'Saving...' : 'Save Trainer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedTrainer && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-xl font-bold">{selectedTrainer.firstName} {selectedTrainer.lastName}</h2>
                <p className="text-xs font-mono text-gray-500">{selectedTrainer.trainerCode}</p>
              </div>
              <button onClick={() => setSelectedTrainer(null)}><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <div>
              <h3 className="font-bold text-sm mb-2">Assigned Members ({getAssignedMembers(selectedTrainer._id).length})</h3>
              <div className="space-y-2">
                {getAssignedMembers(selectedTrainer._id).map((m: any) => (
                  <div key={m._id} className="border border-white/10 rounded-xl p-3 flex justify-between items-center text-sm">
                    <div><p className="font-semibold">{m.firstName} {m.lastName}</p><p className="text-xs font-mono text-gray-500">{m.memberCode}</p></div>
                    <p className="text-xs text-gray-400">{m.phone}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {createdCreds && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Trainer Login Credentials Generated</h3>
            <div className="rounded-xl bg-white/[0.02] border border-white/10 p-4 space-y-2 text-sm font-mono">
              <p><span className="text-gray-500">Email:</span> {createdCreds.email}</p>
              <p><span className="text-gray-500">Temp Password:</span> {createdCreds.temporaryPassword}</p>
            </div>
            <button onClick={() => setCreatedCreds(null)} className="erp-btn-primary w-full">Done</button>
          </div>
        </div>
      )}
    </div>
  );
}
