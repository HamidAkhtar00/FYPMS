import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import ProposalSubmission from './ProposalSubmission';
import ProposalsList from './ProposalsList';
import ProjectView from './ProjectView';
import { FileText, FolderOpen, User } from 'lucide-react';

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('proposals');
  const [proposals, setProposals] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSubmitForm, setShowSubmitForm] = useState(false);

  useEffect(() => {
    fetchData();
  }, [profile]);

  const fetchData = async () => {
    if (!profile) return;

    setLoading(true);

    const { data: proposalsData } = await supabase
      .from('proposals')
      .select(`
        *,
        supervisor:supervisor_id (full_name, department)
      `)
      .eq('student_id', profile.id)
      .order('created_at', { ascending: false });

    const { data: projectsData } = await supabase
      .from('projects')
      .select(`
        *,
        supervisor:supervisor_id (full_name, department, email)
      `)
      .eq('student_id', profile.id)
      .order('created_at', { ascending: false });

    setProposals(proposalsData || []);
    setProjects(projectsData || []);
    setLoading(false);
  };

  const tabs = [
    { id: 'proposals', label: 'My Proposals', icon: FileText },
    { id: 'projects', label: 'My Projects', icon: FolderOpen },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">Student Dashboard</h1>
            <p className="mt-2 text-gray-600">
              Welcome back, {profile?.full_name}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6" aria-label="Tabs">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`
                      flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition
                      ${activeTab === tab.id
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
                <p className="mt-4 text-gray-600">Loading...</p>
              </div>
            ) : (
              <>
                {activeTab === 'proposals' && (
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-xl font-semibold text-gray-900">
                        Project Proposals
                      </h2>
                      <button
                        onClick={() => setShowSubmitForm(true)}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
                      >
                        Submit New Proposal
                      </button>
                    </div>

                    {showSubmitForm ? (
                      <ProposalSubmission
                        onClose={() => setShowSubmitForm(false)}
                        onSuccess={() => {
                          setShowSubmitForm(false);
                          fetchData();
                        }}
                      />
                    ) : (
                      <ProposalsList proposals={proposals} />
                    )}
                  </div>
                )}

                {activeTab === 'projects' && (
                  <div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">
                      Active Projects
                    </h2>
                    {projects.length === 0 ? (
                      <div className="text-center py-12">
                        <FolderOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">No active projects yet</p>
                        <p className="text-sm text-gray-500 mt-2">
                          Submit a proposal and wait for approval to start a project
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {projects.map((project) => (
                          <ProjectView key={project.id} project={project} />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
