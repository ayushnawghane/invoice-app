'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Input, Select } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { RoleBadge } from '@/components/ui/Badge';
import type { Profile, Role } from '@/lib/types';

export default function UsersManager({ members }: { members: Profile[] }) {
  const router = useRouter();
  const supabase = createClient();
  const { profile: me } = useAuth();

  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<Role>('member');
  const [inviteError, setInviteError] = useState('');
  const [inviteSuccess, setInviteSuccess] = useState('');
  const [inviting, setInviting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError('');
    setInviteSuccess('');
    setInviting(true);

    const res = await fetch('/api/invites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: inviteEmail, role: inviteRole }),
    });
    const data = await res.json();

    if (!res.ok) {
      setInviteError(data.error ?? 'Failed to send invite');
    } else {
      setInviteSuccess(`Invite sent to ${inviteEmail}`);
      setInviteEmail('');
    }
    setInviting(false);
  };

  const changeRole = async (userId: string, role: Role) => {
    setBusyId(userId);
    await supabase.from('profiles').update({ role }).eq('id', userId);
    router.refresh();
    setBusyId(null);
  };

  const removeMember = async (userId: string, name: string) => {
    if (!confirm(`Remove ${name} from your company? They will lose access immediately.`)) return;
    setBusyId(userId);
    await supabase.from('profiles').update({ company_id: null, role: 'member' }).eq('id', userId);
    router.refresh();
    setBusyId(null);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="text-sm font-semibold text-slate-900">Invite a teammate</CardHeader>
        <CardBody>
          {inviteError && <div className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{inviteError}</div>}
          {inviteSuccess && (
            <div className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{inviteSuccess}</div>
          )}
          <form onSubmit={handleInvite} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <Input
                label="Email"
                type="email"
                required
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
            <div className="w-full sm:w-40">
              <Select label="Role" value={inviteRole} onChange={(e) => setInviteRole(e.target.value as Role)}>
                <option value="member">Member</option>
                <option value="admin">Admin</option>
              </Select>
            </div>
            <Button type="submit" loading={inviting}>
              Send invite
            </Button>
          </form>
          <p className="mt-2 text-xs text-slate-500">
            They&apos;ll get an email from Supabase with a sign-in link, set a password, and land right in your
            company.
          </p>
        </CardBody>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="text-sm font-semibold text-slate-900">Members</CardHeader>
        <div className="divide-y divide-slate-100">
          {members.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3">
              <div>
                <p className="font-medium text-slate-900">
                  {m.name} {m.id === me?.id && <span className="text-xs text-slate-400">(you)</span>}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {m.id === me?.id ? (
                  <RoleBadge role={m.role} />
                ) : (
                  <select
                    value={m.role}
                    disabled={busyId === m.id}
                    onChange={(e) => changeRole(m.id, e.target.value as Role)}
                    className="rounded-lg border border-slate-300 px-2 py-1 text-sm"
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                )}
                {m.id !== me?.id && (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    loading={busyId === m.id}
                    onClick={() => removeMember(m.id, m.name)}
                  >
                    Remove
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
