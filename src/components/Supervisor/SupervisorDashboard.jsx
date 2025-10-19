import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import ProposalReview from './ProposalReview';
import SupervisedProjects from './SupervisedProjects';
import { FileText, FolderOpen } from 'lucide-react';

export default function SupervisorDashboard() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('proposals');
  const [proposals, setProposals] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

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
        student:student_id (full_name, department, registration_number, email)
      `)
      .eq('supervisor_id', profile.id)
      .order('created_at', { ascending: false });

    const { data: projectsData } = await supabase
      .from('projects')
      .select(`
        *,
        student:student_id (full_name, department, registration_number, email)
      `)
      .eq('supervisor_id', profile.id)
      .order('created_at', { ascending: false });

    setProposals(proposalsData || []);
    setProjects(projectsData || []);
    setLoading(false);
  };

  const tabs = [
    { id: 'proposals', label: 'Pending Proposals', icon: FileText },
    { id: 'projects', label: 'Supervised Projects', icon: FolderOpen },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-gray-900">Supervisor Dashboard</h1>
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
                    {tab.id === 'proposals' && proposals.filter(p => p.status === 'pending').length > 0 && (
                      <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                        {proposals.filter(p => p.status === 'pending').length}
                      </span>
                    )}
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
                  <ProposalReview proposals={proposals} onUpdate={fetchData} />
                )}

                {activeTab === 'projects' && (
                  <SupervisedProjects projects={projects} onUpdate={fetchData} />
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
