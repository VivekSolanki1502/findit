import { useSupabase } from '../hooks/useSupabase';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { supabase, user } = useSupabase();
  const [pendingClaims, setPendingClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) return;
    const fetchClaims = async () => {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('profile_id', user.id)
        .single();
      if (profileError || !profile || !['admin', 'superadmin'].includes(profile.role)) {
        setPermissionError('This area requires admin permissions.');
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from('item_claims')
        .select('claim_id, state, match_id, claimer_profile_id')
        .eq('state', 'requested');
      if (!error && data) setPendingClaims(data);
      setLoading(false);
    };
    fetchClaims();
  }, [user, supabase]);

  const handleApprove = async (claimId: string) => {
    const { error } = await supabase.functions.invoke('approve_claim', {
      body: { claim_id: claimId, action: 'approve' },
    });
    if (error) alert('Error approving claim: ' + error.message);
    else window.location.reload();
  };

  const handleReject = async (claimId: string) => {
    const { error } = await supabase.functions.invoke('approve_claim', {
      body: { claim_id: claimId, action: 'reject', reason: 'Ownership could not be verified by an admin' },
    });
    if (error) alert('Error rejecting claim: ' + error.message);
    else window.location.reload();
  };

  if (loading) return <p className="p-8">Loading admin data…</p>;
  if (!user) return <p className="p-8">Please <a href="/login" className="text-accent">log in</a> as admin.</p>;
  if (permissionError) return <p className="p-8" role="alert">{permissionError}</p>;

  return (
    <div className="p-6 bg-secondary min-h-screen text-primary">
      <h1 className="text-3xl font-display mb-4">Admin Dashboard</h1>
      <section className="mb-8">
        <h2 className="text-2xl font-semibold mb-2">Pending Claim Requests</h2>
        {pendingClaims.length === 0 ? (
          <p>No pending claims.</p>
        ) : (
          <table className="w-full table-auto border">
            <thead className="bg-primary text-white">
              <tr>
                <th className="p-2">Claim ID</th>
                <th className="p-2">Match ID</th>
                <th className="p-2">Claimer</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pendingClaims.map(c => (
                <tr key={c.claim_id} className="border-t">
                  <td className="p-2">{c.claim_id}</td>
                  <td className="p-2">{c.match_id}</td>
                  <td className="p-2">{c.claimer_profile_id}</td>
                  <td className="p-2 space-x-2">
                    <button
                      onClick={() => handleApprove(c.claim_id)}
                      className="inline-flex items-center px-3 py-1 bg-success text-white rounded hover:bg-success/90"
                    >
                      <CheckCircle className="mr-1" size={14} /> Approve
                    </button>
                    <button
                      onClick={() => handleReject(c.claim_id)}
                      className="inline-flex items-center px-3 py-1 bg-error text-white rounded hover:bg-error/90"
                    >
                      <XCircle className="mr-1" size={14} /> Reject
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
      <section>
        <button
          onClick={() => navigate('/leaderboard')}
          className="px-4 py-2 bg-accent text-white rounded hover:bg-accent/90"
        >
          View Leaderboard
        </button>
      </section>
    </div>
  );
}
