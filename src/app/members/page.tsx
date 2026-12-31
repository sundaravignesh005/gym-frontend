'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { useGetMembersQuery, useDeleteMemberMutation } from '@/store/features/gym/gymApi';
import { useCreateMemberLoginMutation } from '@/store/features/gym/gymExtensionApi';
import { Users, Search, Plus, Edit, Trash2, Mail, Phone, KeyRound } from 'lucide-react';
import Link from 'next/link';

function MembersContent() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get('search') || '';
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [page, setPage] = useState(1);
  const [createdCreds, setCreatedCreds] = useState<{ email: string; temporaryPassword: string } | null>(null);
  const limit = 20;

  useEffect(() => {
    const q = searchParams.get('search') || '';
    if (q) setSearchTerm(q);
  }, [searchParams]);

  const { data, isLoading, refetch } = useGetMembersQuery({
    search: searchTerm || undefined,
    page,
    limit,
  });

  const [deleteMember] = useDeleteMemberMutation();
  const [createMemberLogin] = useCreateMemberLoginMutation();

  const handleProvisionLogin = async (id: string) => {
    try {
      const res = await createMemberLogin({ id }).unwrap();
      setCreatedCreds({
        email: res.data.user.email,
        temporaryPassword: res.data.temporaryPassword,
      });
    } catch (error: any) {
      alert(error?.data?.message || 'Failed to create member login');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to deactivate "${name}"?`)) {
      try {
        await deleteMember(id).unwrap();
        refetch();
      } catch {
        alert('Failed to deactivate member');
      }
    }
  };

  const members = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="space-y-6 max-w-[1440px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="erp-page-title flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#84cc16]/30 bg-[#84cc16]/10 text-[#84cc16] shadow-sm">
              <Users className="h-5 w-5" />
            </span>
            Members Directory
          </h1>
          <p className="erp-page-subtitle">Manage registered gym members, trainer assignments, and portal access</p>
        </div>
        <Link href="/members/new" className="erp-btn-primary">
          <Plus className="w-4 h-4" />
          New Registration
        </Link>
      </div>

      {/* Search */}
      <div className="erp-card p-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
          <input
            type="text"
            placeholder="Search members by name, member code, email, or phone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="erp-input pl-10"
          />
        </div>
      </div>

      {/* Table */}
      <div className="erp-table-wrap">
        {isLoading ? (
          <div className="p-12 text-center text-gray-500 text-sm">Loading members...</div>
        ) : members.length === 0 ? (
          <div className="p-12 text-center text-gray-500 text-sm">
            No members found. Register your first member to get started.
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="erp-table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Contact</th>
                    <th>Joining Date</th>
                    <th>Status</th>
                    <th className="text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member._id}>
                      <td>
                        <Link href={`/members/${member._id}`} className="font-bold text-white hover:text-[#84cc16] transition">
                          {member.fullName}
                        </Link>
                        <div className="font-mono text-xs text-gray-500">{member.memberCode}</div>
                      </td>
                      <td>
                        <div className="text-xs space-y-1 text-gray-400">
                          <div className="flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-gray-500" />
                            {member.email}
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-gray-500" />
                            {member.phone}
                          </div>
                        </div>
                      </td>
                      <td className="text-xs text-gray-400">
                        {new Date(member.joiningDate).toLocaleDateString()}
                      </td>
                      <td>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            member.status === 'ACTIVE'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : member.status === 'SUSPENDED'
                              ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              : 'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                          }`}
                        >
                          {member.status}
                        </span>
                      </td>
                      <td className="text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {!(member as any).user && (
                            <button
                              onClick={() => handleProvisionLogin(member._id)}
                              className="inline-flex items-center gap-1 rounded-xl bg-[#84cc16]/10 border border-[#84cc16]/20 px-2.5 py-1.5 text-xs font-semibold text-[#84cc16] hover:bg-[#84cc16]/20 transition"
                              title="Create Member Login"
                            >
                              <KeyRound className="w-3.5 h-3.5" />
                              Login
                            </button>
                          )}
                          <Link
                            href={`/members/${member._id}`}
                            className="rounded-xl border border-white/10 bg-[#121214] p-1.5 text-[#84cc16] hover:bg-[#121214]/5 transition"
                            title="View / Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </Link>
                          <button
                            onClick={() => handleDelete(member._id, member.fullName)}
                            className="rounded-xl border border-white/10 bg-[#121214] p-1.5 text-rose-400 hover:bg-[#121214]/5 transition"
                            title="Deactivate"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {meta && meta.pages > 1 && (
              <div className="px-5 py-4 border-t border-white/5 flex items-center justify-between text-xs text-gray-400">
                <div>
                  Showing <span className="font-bold text-white">{(meta.page - 1) * meta.limit + 1}</span> to{' '}
                  <span className="font-bold text-white">{Math.min(meta.page * meta.limit, meta.total)}</span> of{' '}
                  <span className="font-bold text-white">{meta.total}</span> members
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="erp-btn-secondary px-3 py-1.5 text-xs"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page >= meta.pages}
                    className="erp-btn-secondary px-3 py-1.5 text-xs"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {createdCreds && (
        <div className="erp-modal-backdrop">
          <div className="erp-modal max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">Member Login Credentials Generated</h3>
            <div className="rounded-xl bg-[#09090b] border border-white/10 p-4 space-y-2 text-sm font-mono text-gray-300">
              <p><span className="text-gray-500">Email:</span> {createdCreds.email}</p>
              <p><span className="text-gray-500">Temp Password:</span> {createdCreds.temporaryPassword}</p>
            </div>
            <button onClick={() => setCreatedCreds(null)} className="erp-btn-primary w-full">
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MembersPage() {
  return (
    <Suspense fallback={<div className="p-6 text-gray-500">Loading members...</div>}>
      <MembersContent />
    </Suspense>
  );
}
