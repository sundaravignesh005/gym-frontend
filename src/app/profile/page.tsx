'use client';

import { useState, useEffect } from 'react';
import { UserCircle, Lock, Save, CheckCircle } from 'lucide-react';
import { useGetMeQuery, useUpdateOwnProfileMutation, useChangePasswordMutation } from '@/store/features/auth/authApi';
import { useAppDispatch } from '@/store/hooks';
import { updateAuthProfile } from '@/store/features/auth/authSlice';

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const { data: meData, isLoading } = useGetMeQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateOwnProfileMutation();
  const [changePassword, { isLoading: isChangingPass }] = useChangePasswordMutation();

  const user = meData?.data?.user;
  const profile = meData?.data?.profile;

  const [form, setForm] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    qualification: '',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: profile?.phone || user.phone || '',
        street: profile?.address?.street || '',
        city: profile?.address?.city || '',
        state: profile?.address?.state || '',
        pincode: profile?.address?.pincode || '',
        qualification: profile?.qualification || '',
      });
    }
  }, [user, profile]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    try {
      const res = await updateProfile({
        name: form.name,
        phone: form.phone,
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          country: 'India',
        },
        qualification: form.qualification || undefined,
      }).unwrap();
      dispatch(updateAuthProfile(res.data));
      setMsg('Profile updated successfully.');
    } catch (error: any) {
      setErr(error?.data?.message || 'Failed to update profile');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg('');
    setErr('');
    if (passwords.newPassword !== passwords.confirmPassword) {
      setErr('New passwords do not match');
      return;
    }
    try {
      await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      }).unwrap();
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setMsg('Password changed successfully.');
    } catch (error: any) {
      setErr(error?.data?.message || 'Failed to change password');
    }
  };

  if (isLoading) {
    return (
      <div className="erp-card p-10 text-center text-gray-500">
        Loading your profile...
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-glow">
            <UserCircle className="w-5 h-5" />
          </span>
          My Profile &amp; Security
        </h1>
        <p className="erp-page-subtitle">Manage your personal contact information and login password</p>
      </div>

      {msg && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-emerald-700">
          <CheckCircle className="h-4 w-4 shrink-0" />
          {msg}
        </div>
      )}
      {err && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-medium text-rose-700">
          {err}
        </div>
      )}

      {/* Account Summary */}
      <div className="erp-card p-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">User Code</p>
          <p className="font-mono font-bold text-white mt-1">{user?.userCode}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Role</p>
          <span className="inline-flex mt-1 rounded-full bg-[#84cc16]/10 text-[#84cc16] border border-blue-200 px-2.5 py-0.5 text-xs font-semibold">
            {user?.role}
          </span>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">Email</p>
          <p className="font-semibold text-white truncate mt-1">{user?.email}</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">ERP ID</p>
          <p className="font-mono font-bold text-white mt-1">
            {profile?.memberCode || profile?.trainerCode || profile?.employeeCode || 'ADMIN'}
          </p>
        </div>
      </div>

      {/* Edit Profile */}
      <form onSubmit={handleSaveProfile} className="erp-card p-6 space-y-5">
        <h2 className="text-lg font-bold text-white">Personal Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="erp-label">Display Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="erp-input"
            />
          </div>
          <div>
            <label className="erp-label">Phone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="erp-input"
            />
          </div>
          {user?.role === 'TRAINER' && (
            <div className="md:col-span-2">
              <label className="erp-label">Qualification</label>
              <input
                type="text"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                className="erp-input"
              />
            </div>
          )}
          <div className="md:col-span-2">
            <label className="erp-label">Street Address</label>
            <input
              type="text"
              value={form.street}
              onChange={(e) => setForm({ ...form, street: e.target.value })}
              className="erp-input"
            />
          </div>
          <div>
            <label className="erp-label">City</label>
            <input
              type="text"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              className="erp-input"
            />
          </div>
          <div>
            <label className="erp-label">State / Pincode</label>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="State"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="erp-input"
              />
              <input
                type="text"
                placeholder="Pincode"
                value={form.pincode}
                onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                className="erp-input"
              />
            </div>
          </div>
        </div>
        <button type="submit" disabled={isSaving} className="erp-btn-primary">
          <Save className="h-4 w-4" />
          {isSaving ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </form>

      {/* Change Password */}
      <form onSubmit={handlePasswordChange} className="erp-card p-6 space-y-5">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Lock className="h-5 w-5 text-[#84cc16]" />
          Update Password
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="erp-label">Current Password</label>
            <input
              type="password"
              required
              value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
              className="erp-input"
            />
          </div>
          <div>
            <label className="erp-label">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
              className="erp-input"
            />
          </div>
          <div>
            <label className="erp-label">Confirm Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={passwords.confirmPassword}
              onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
              className="erp-input"
            />
          </div>
        </div>
        <button type="submit" disabled={isChangingPass} className="erp-btn-dark">
          {isChangingPass ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}
