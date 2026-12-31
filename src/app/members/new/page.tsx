'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  UserPlus,
  ArrowLeft,
  CheckCircle,
  Download,
  CreditCard,
  IndianRupee,
  KeyRound,
  Sparkles,
} from 'lucide-react';
import { useGetMembershipPlansQuery, useGetTrainersQuery } from '@/store/features/gym/gymApi';
import {
  useRegisterMemberMutation,
  useGetCrmLeadByIdQuery,
  useGetGymSettingsQuery,
} from '@/store/features/gym/gymExtensionApi';
import { downloadAuthenticatedPdf } from '@/lib/downloadPdf';

const PAYMENT_METHODS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'GOOGLE_PAY', label: 'Google Pay' },
  { value: 'PHONEPE', label: 'PhonePe' },
  { value: 'DEBIT_CARD', label: 'Debit Card' },
  { value: 'CREDIT_CARD', label: 'Credit Card' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'PAYMENT_GATEWAY', label: 'Payment Gateway' },
];

function RegistrationForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const leadId = searchParams.get('leadId') || '';

  const { data: leadData } = useGetCrmLeadByIdQuery(leadId, { skip: !leadId });
  const { data: plansData } = useGetMembershipPlansQuery();
  const { data: trainersData } = useGetTrainersQuery();
  const { data: settingsData } = useGetGymSettingsQuery();
  const [registerMember, { isLoading }] = useRegisterMemberMutation();

  const plans = plansData?.data || [];
  const trainers = trainersData?.data || [];
  const settings = settingsData?.data;

  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    whatsappNumber: '',
    whatsappConsent: false,
    dateOfBirth: '',
    gender: 'MALE',
    street: '',
    city: '',
    state: '',
    pincode: '',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelation: '',
    planId: '',
    startDate: new Date().toISOString().split('T')[0],
    registrationFee: '',
    discount: '0',
    taxRate: '',
    paymentMethod: 'CASH',
    paymentType: 'FULL',
    amountPaid: '',
    transactionId: '',
    assignedTrainer: '',
    notes: '',
  });

  useEffect(() => {
    const lead = leadData?.data;
    if (lead) {
      const parts = (lead.fullName || '').trim().split(/\s+/);
      setForm((prev) => ({
        ...prev,
        firstName: parts[0] || '',
        lastName: parts.slice(1).join(' ') || '',
        email: lead.email || '',
        phone: lead.phone || '',
        planId: lead.interestedPlan?._id || lead.interestedPlan || prev.planId,
        notes: lead.notes ? `Converted from CRM ${lead.leadCode}: ${lead.notes}` : `Converted from CRM ${lead.leadCode}`,
      }));
    }
  }, [leadData]);

  useEffect(() => {
    if (settings && form.taxRate === '') {
      setForm((prev) => ({ ...prev, taxRate: String(settings.defaultTaxRate ?? 18) }));
    }
  }, [settings, form.taxRate]);

  const selectedPlan = plans.find((p: any) => p._id === form.planId);

  const handlePlanChange = (planId: string) => {
    const plan = plans.find((p: any) => p._id === planId);
    setForm((prev) => ({
      ...prev,
      planId,
      registrationFee: plan ? String(plan.registrationFee ?? 0) : '',
    }));
  };

  const calculateExpiryDate = () => {
    if (!form.startDate || !selectedPlan) return '';
    const d = new Date(form.startDate);
    const val = Number(selectedPlan.duration?.value || 1);
    const unit = selectedPlan.duration?.unit || 'MONTHS';
    if (unit === 'DAYS') d.setDate(d.getDate() + val);
    else if (unit === 'MONTHS') d.setMonth(d.getMonth() + val);
    else if (unit === 'YEARS') d.setFullYear(d.getFullYear() + val);
    return d.toISOString().split('T')[0];
  };

  const membershipAmount = Number(selectedPlan?.price || 0);
  const regFee = Number(form.registrationFee || 0);
  const discount = Math.max(0, Number(form.discount || 0));
  const taxRate = Number(form.taxRate || 0);
  const subtotal = membershipAmount + regFee;
  const taxable = Math.max(0, subtotal - discount);
  const taxAmount = parseFloat(((taxable * taxRate) / 100).toFixed(2));
  const totalAmount = parseFloat((taxable + taxAmount).toFixed(2));
  const amountPaid = Math.min(totalAmount, Math.max(0, Number(form.amountPaid || 0)));
  const pendingAmount = parseFloat(Math.max(0, totalAmount - amountPaid).toFixed(2));

  const computedPaymentStatus = !selectedPlan
    ? 'N/A'
    : amountPaid >= totalAmount
    ? 'PAID'
    : amountPaid > 0
    ? 'PARTIALLY PAID'
    : 'PENDING';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const payload: any = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        whatsappNumber: form.whatsappNumber || undefined,
        whatsappConsent: form.whatsappConsent,
        dateOfBirth: form.dateOfBirth || undefined,
        gender: form.gender,
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          pincode: form.pincode,
          country: 'India',
        },
        emergencyContact: {
          name: form.emergencyName,
          phone: form.emergencyPhone,
          relationship: form.emergencyRelation,
        },
        planId: form.planId || undefined,
        startDate: form.startDate,
        registrationFee: form.registrationFee !== '' ? Number(form.registrationFee) : undefined,
        discount,
        taxRate,
        paymentMethod: form.paymentMethod,
        paymentType: amountPaid >= totalAmount ? 'FULL' : form.paymentType,
        amountPaid,
        transactionId: form.transactionId || undefined,
        assignedTrainer: form.assignedTrainer || undefined,
        leadId: leadId || undefined,
        notes: form.notes || undefined,
      };

      const res = await registerMember(payload).unwrap();
      setResult(res.data);
    } catch (err: any) {
      setError(err?.data?.message || 'Registration failed. Please check fields and try again.');
    }
  };

  if (result) {
    const { member, membership, invoice, loginCredentials } = result;
    return (
      <div className="max-w-3xl mx-auto erp-card p-8 space-y-6">
        <div className="flex items-center gap-3.5">
          <div className="p-3 bg-emerald-100 rounded-2xl text-emerald-600">
            <CheckCircle className="h-8 w-8" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">Member Registration Complete!</h1>
            <p className="text-sm text-gray-500">
              Member profile, membership, PDF invoice, and portal credentials have been provisioned.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-white/[0.02] rounded-2xl p-5 border border-white/10 text-sm">
          <div>
            <p className="text-xs text-gray-500">Member Name</p>
            <p className="font-bold text-white">{member?.fullName}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Generated Member ID</p>
            <p className="font-mono font-bold text-[#84cc16]">{member?.memberCode}</p>
          </div>
          {membership && (
            <>
              <div>
                <p className="text-xs text-gray-500">Membership #</p>
                <p className="font-semibold">{membership.membershipNumber} ({membership.status})</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Validity</p>
                <p className="font-semibold">
                  {new Date(membership.startDate).toLocaleDateString()} →{' '}
                  {new Date(membership.endDate).toLocaleDateString()}
                </p>
              </div>
            </>
          )}
          {invoice && (
            <>
              <div>
                <p className="text-xs text-gray-500">Invoice Number</p>
                <p className="font-mono font-semibold">{invoice.invoiceNumber} ({invoice.status})</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Paid / Pending</p>
                <p className="font-semibold tabular-nums">
                  ₹{invoice.paidAmount} Paid • ₹{invoice.pendingAmount} Pending
                </p>
              </div>
            </>
          )}
        </div>

        {loginCredentials && (
          <div className="rounded-2xl bg-[#84cc16]/10 border border-blue-200 p-5 space-y-2">
            <p className="text-sm font-bold text-blue-900 flex items-center gap-2">
              <KeyRound className="h-4 w-4" />
              Auto-Generated Member Portal Login
            </p>
            <div className="text-sm font-mono text-blue-800 space-y-1">
              <p>Email: {loginCredentials.email}</p>
              <p>Temporary Password: {loginCredentials.temporaryPassword}</p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          {invoice?._id && (
            <button
              onClick={() =>
                downloadAuthenticatedPdf(
                  `/gym/invoices/${invoice._id}/pdf`,
                  `${invoice.invoiceNumber}.pdf`
                ).catch((e) => alert(e.message))
              }
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <Download className="h-4 w-4" />
              Download PDF Invoice
            </button>
          )}
          <button onClick={() => router.push(`/members/${member._id}`)} className="erp-btn-primary">
            View Member Profile
          </button>
          <button onClick={() => router.push('/members')} className="erp-btn-secondary">
            Back to Members
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <Link href="/members" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#84cc16] hover:underline mb-3">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Members
        </Link>
        <h1 className="erp-page-title flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-sm">
            <UserPlus className="h-5 w-5" />
          </span>
          New Member Registration
        </h1>
        <p className="erp-page-subtitle">
          {leadId
            ? 'Converting CRM lead — prospect details prefilled automatically'
            : 'Unified member onboarding, membership plan assignment, billing, and login provisioning'}
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="erp-card p-6 space-y-4">
          <h2 className="text-base font-bold text-white">1. Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="erp-label">First Name *</label>
              <input type="text" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Last Name *</label>
              <input type="text" required value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Gender</label>
              <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="erp-select w-full">
                <option value="MALE">Male</option>
                <option value="FEMALE">Female</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="erp-label">Phone Number *</label>
              <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Email *</label>
              <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">WhatsApp Number (Optional)</label>
              <input 
                type="tel" 
                value={form.whatsappNumber} 
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })} 
                className="erp-input" 
                placeholder="Leave empty to use phone number"
              />
              <p className="text-xs text-gray-500 mt-1">If empty, we use the phone number above. Use an Indian 10-digit number, +91, or 91 format.</p>
            </div>
            <div>
              <label className="erp-label">Date of Birth</label>
              <input type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} className="erp-input" />
            </div>
            <div className="md:col-span-3">
              <label className="flex items-center gap-2 text-sm text-gray-300">
                <input 
                  type="checkbox" 
                  checked={form.whatsappConsent} 
                  onChange={(e) => setForm({ ...form, whatsappConsent: e.target.checked })} 
                  className="rounded border-white/10 bg-[#121214] text-[#84cc16] focus:ring-[#84cc16]/20"
                />
                <span>I consent to receive WhatsApp notifications for payments, attendance, membership updates, and birthday wishes (optional)</span>
              </label>
            </div>
            <div className="md:col-span-2">
              <label className="erp-label">Street Address</label>
              <input type="text" value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">City</label>
              <input type="text" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Emergency Contact Name</label>
              <input type="text" value={form.emergencyName} onChange={(e) => setForm({ ...form, emergencyName: e.target.value })} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Emergency Phone</label>
              <input type="tel" value={form.emergencyPhone} onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Relationship</label>
              <input type="text" value={form.emergencyRelation} onChange={(e) => setForm({ ...form, emergencyRelation: e.target.value })} placeholder="Spouse, Parent..." className="erp-input" />
            </div>
          </div>
        </div>

        <div className="erp-card p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-[#84cc16]" />
            2. Membership Plan &amp; Pricing
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="erp-label">Membership Plan *</label>
              <select required value={form.planId} onChange={(e) => handlePlanChange(e.target.value)} className="erp-select w-full">
                <option value="">-- Select Plan --</option>
                {plans.filter((p: any) => p.isActive).map((p: any) => (
                  <option key={p._id} value={p._id}>
                    {p.planName} — ₹{p.price} ({p.duration?.value} {p.duration?.unit})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="erp-label">Assign Trainer (Optional)</label>
              <select value={form.assignedTrainer} onChange={(e) => setForm({ ...form, assignedTrainer: e.target.value })} className="erp-select w-full">
                <option value="">Assign Later</option>
                {trainers.filter((t: any) => t.status === 'ACTIVE').map((t: any) => (
                  <option key={t._id} value={t._id}>{t.firstName} {t.lastName} ({t.trainerCode})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="erp-label">Start Date *</label>
              <input type="date" required value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Duration</label>
              <input type="text" disabled value={selectedPlan ? `${selectedPlan.duration?.value} ${selectedPlan.duration?.unit}` : 'Select a plan'} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Expiry Date (Auto)</label>
              <input type="date" disabled value={calculateExpiryDate()} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Registration Fee (₹)</label>
              <input type="number" min="0" value={form.registrationFee} onChange={(e) => setForm({ ...form, registrationFee: e.target.value })} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Discount (₹)</label>
              <input type="number" min="0" disabled={selectedPlan && selectedPlan.discountEligible === false} value={form.discount} onChange={(e) => setForm({ ...form, discount: e.target.value })} className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Tax Rate (%)</label>
              <input type="number" min="0" max="100" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: e.target.value })} className="erp-input" />
            </div>
          </div>

          {selectedPlan && (
            <div className="rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-4 grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
              <div><p className="text-xs text-[#84cc16]">Plan Price</p><p className="font-bold tabular-nums">₹{membershipAmount.toLocaleString('en-IN')}</p></div>
              <div><p className="text-xs text-[#84cc16]">Reg. Fee</p><p className="font-bold tabular-nums">₹{regFee.toLocaleString('en-IN')}</p></div>
              <div><p className="text-xs text-[#84cc16]">Discount</p><p className="font-bold text-emerald-700 tabular-nums">-₹{discount.toLocaleString('en-IN')}</p></div>
              <div><p className="text-xs text-[#84cc16]">Tax ({taxRate}%)</p><p className="font-bold tabular-nums">₹{taxAmount.toLocaleString('en-IN')}</p></div>
              <div><p className="text-xs text-[#84cc16]">Total Payable</p><p className="text-lg font-extrabold text-[#84cc16] tabular-nums">₹{totalAmount.toLocaleString('en-IN')}</p></div>
            </div>
          )}
        </div>

        <div className="erp-card p-6 space-y-4">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <IndianRupee className="h-5 w-5 text-emerald-600" />
            3. Payment &amp; Billing
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="erp-label">Payment Method *</label>
              <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className="erp-select w-full">
                {PAYMENT_METHODS.map((m) => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="erp-label">Amount Paid (₹) *</label>
              <div className="flex gap-1.5">
                <input type="number" min="0" max={totalAmount || undefined} step="0.01" required value={form.amountPaid} onChange={(e) => setForm({ ...form, amountPaid: e.target.value })} className="erp-input" />
                {totalAmount > 0 && (
                  <button type="button" onClick={() => setForm({ ...form, amountPaid: String(totalAmount) })} className="erp-btn-secondary px-3 text-xs">
                    Full
                  </button>
                )}
              </div>
            </div>
            <div>
              <label className="erp-label">Pending Balance</label>
              <input type="text" disabled value={`₹${pendingAmount.toLocaleString('en-IN')}`} className="erp-input font-bold text-amber-700" />
            </div>
            <div>
              <label className="erp-label">Payment Status</label>
              <div className="erp-input bg-white/[0.02] font-bold text-gray-200">{computedPaymentStatus}</div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="erp-label">Transaction / Reference ID</label>
              <input type="text" value={form.transactionId} onChange={(e) => setForm({ ...form, transactionId: e.target.value })} placeholder="UPI Ref / Card Auth" className="erp-input" />
            </div>
            <div>
              <label className="erp-label">Notes</label>
              <input type="text" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="erp-input" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3">
          <Link href="/members" className="erp-btn-secondary">Cancel</Link>
          <button type="submit" disabled={isLoading} className="erp-btn-primary px-6 py-3">
            <Sparkles className="h-4 w-4" />
            {isLoading ? 'Completing Registration...' : 'Complete Registration & Generate Invoice'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function NewMemberPage() {
  return (
    <Suspense fallback={<div className="p-6 text-gray-500">Loading registration form...</div>}>
      <RegistrationForm />
    </Suspense>
  );
}
