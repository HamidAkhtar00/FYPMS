import { Clock, CheckCircle, XCircle, User } from 'lucide-react';

export default function ProposalsList({ proposals }) {
  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      accepted: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200',
    };

    const icons = {
      pending: Clock,
      accepted: CheckCircle,
      rejected: XCircle,
    };

    const Icon = icons[status];

    return (
      <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium border ${styles[status]}`}>
        <Icon className="w-4 h-4" />
        <span className="capitalize">{status}</span>
      </span>
    );
  };

  if (proposals.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
          <User className="w-8 h-8 text-gray-400" />
        </div>
        <p className="text-gray-600 font-medium">No proposals yet</p>
        <p className="text-sm text-gray-500 mt-2">
          Submit your first project proposal to get started
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {proposals.map((proposal) => (
        <div
          key={proposal.id}
          className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {proposal.title}
              </h3>
              <p className="text-gray-600 text-sm line-clamp-2">
                {proposal.description}
              </p>
            </div>
            <div className="ml-4">
              {getStatusBadge(proposal.status)}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4" />
                <span>Supervisor: {proposal.supervisor?.full_name}</span>
              </div>
              <div className="text-gray-400">•</div>
              <div>
                {new Date(proposal.submitted_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric'
                })}
              </div>
            </div>

            {proposal.status === 'rejected' && proposal.rejection_reason && (
              <button className="text-sm text-red-600 hover:text-red-700 font-medium">
                View Reason
              </button>
            )}
          </div>

          {proposal.status === 'rejected' && proposal.rejection_reason && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">
                <span className="font-semibold">Rejection Reason:</span> {proposal.rejection_reason}
              </p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
