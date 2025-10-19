import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { User, Mail, BookOpen, CheckCircle, XCircle, Clock } from 'lucide-react';

export default function ProposalReview({ proposals, onUpdate }) {
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAccept = async (proposal) => {
    setLoading(true);

    try {
      const { error: updateError } = await supabase
        .from('proposals')
        .update({
          status: 'accepted',
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', proposal.id);

      if (updateError) throw updateError;

      const { error: projectError } = await supabase
        .from('projects')
        .insert([{
          proposal_id: proposal.id,
          student_id: proposal.student_id,
          supervisor_id: proposal.supervisor_id,
          title: proposal.title,
          description: proposal.description,
          status: 'active',
        }]);

      if (projectError) throw projectError;

      onUpdate();
      setSelectedProposal(null);
    } catch (err) {
      alert('Failed to accept proposal: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async (proposal) => {
    if (!rejectionReason.trim()) {
      alert('Please provide a reason for rejection');
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase
        .from('proposals')
        .update({
          status: 'rejected',
          rejection_reason: rejectionReason,
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', proposal.id);

      if (error) throw error;

      onUpdate();
      setSelectedProposal(null);
      setRejectionReason('');
    } catch (err) {
      alert('Failed to reject proposal: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const pendingProposals = proposals.filter(p => p.status === 'pending');
  const reviewedProposals = proposals.filter(p => p.status !== 'pending');

  return (
    <div>
      <h2 className="text-xl font-semibold text-gray-900 mb-6">
        Review Project Proposals
      </h2>

      {pendingProposals.length === 0 && reviewedProposals.length === 0 ? (
        <div className="text-center py-12">
          <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600">No proposals yet</p>
        </div>
      ) : (
        <>
          {pendingProposals.length > 0 && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <Clock className="w-5 h-5 text-yellow-600" />
                <span>Pending Review ({pendingProposals.length})</span>
              </h3>
              <div className="space-y-4">
                {pendingProposals.map((proposal) => (
                  <div
                    key={proposal.id}
                    className="border-2 border-yellow-200 bg-yellow-50 rounded-lg p-6"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <h4 className="text-xl font-bold text-gray-900 mb-2">
                          {proposal.title}
                        </h4>
                        <p className="text-gray-700 mb-4">{proposal.description}</p>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div className="flex items-center space-x-2 text-gray-600">
                            <User className="w-4 h-4" />
                            <span>{proposal.student?.full_name}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600">
                            <Mail className="w-4 h-4" />
                            <span>{proposal.student?.email}</span>
                          </div>
                          <div className="flex items-center space-x-2 text-gray-600">
                            <BookOpen className="w-4 h-4" />
                            <span>{proposal.student?.registration_number}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {selectedProposal?.id === proposal.id ? (
                      <div className="mt-4 space-y-4 pt-4 border-t border-yellow-300">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Rejection Reason (Optional for acceptance)
                          </label>
                          <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                            rows="3"
                            placeholder="Provide feedback for rejection..."
                          />
                        </div>

                        <div className="flex space-x-3">
                          <button
                            onClick={() => handleAccept(proposal)}
                            disabled={loading}
                            className="flex-1 flex items-center justify-center space-x-2 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                          >
                            <CheckCircle className="w-4 h-4" />
                            <span>Accept Proposal</span>
                          </button>
                          <button
                            onClick={() => handleReject(proposal)}
                            disabled={loading}
                            className="flex-1 flex items-center justify-center space-x-2 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                          >
                            <XCircle className="w-4 h-4" />
                            <span>Reject Proposal</span>
                          </button>
                          <button
                            onClick={() => {
                              setSelectedProposal(null);
                              setRejectionReason('');
                            }}
                            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setSelectedProposal(proposal)}
                        className="mt-4 w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition font-medium"
                      >
                        Review Proposal
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {reviewedProposals.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Reviewed Proposals
              </h3>
              <div className="space-y-4">
                {reviewedProposals.map((proposal) => (
                  <div
                    key={proposal.id}
                    className={`border rounded-lg p-4 ${
                      proposal.status === 'accepted'
                        ? 'border-green-200 bg-green-50'
                        : 'border-red-200 bg-red-50'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{proposal.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">
                          Student: {proposal.student?.full_name}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          proposal.status === 'accepted'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {proposal.status === 'accepted' ? 'Accepted' : 'Rejected'}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
