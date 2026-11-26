import { useParams, Link } from 'react-router-dom';

export default function MatchView() {
  const { matchId } = useParams();
  return (
    <div className="max-w-xl mx-auto p-6 bg-secondary min-h-screen text-primary">
      <h1 className="text-2xl font-display mb-4">Match Details</h1>
      <p className="mb-4">Match ID: {matchId}</p>
      <p className="mb-6 text-gray-600">Ownership verification and claim details will appear here after Supabase is configured.</p>
      <Link to="/dashboard" className="bg-accent text-white px-4 py-2 rounded">Back to dashboard</Link>
    </div>
  );
}
