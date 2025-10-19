import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import MilestoneMarking from './MilestoneMarking';
import ChatInterface from '../Chat/ChatInterface';
import { User, Calendar, MessageSquare, Award, ChevronDown, ChevronUp } from 'lucide-react';

export default function SupervisedProjects({ projects, onUpdate }) {
  const [expandedProject, setExpandedProject] = useState(null);
  const [showChat, setShowChat] = useState(null);
  const [showMarking, setShowMarking] = useState(null);
  const [milestones, setMilestones] = useState({});

  useEffect(() => {
    projects.forEach(project => {
      fetchMilestones(project.id);
    });
  }, [projects]);

  const fetchMilestones = async (projectId) => {
    const { data } = await supabase
      .from('milestones')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });

    setMilestones(prev => ({ ...prev, [projectId]: data || [] }));
  };

  const toggleProject = (projectId) => {
    setExpandedProject(expandedProject === projectId ? null : projectId);
  };

  if (projects.length === 0) {
    return (
      <div className="text-center py-12">
        <Award className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600">No supervised projects yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {projects.map((project) => {
        const projectMilestones = milestones[project.id] || [];
        const isExpanded = expandedProject === project.id;

        return (
          <div
            key={project.id}
            className="border border-gray-200 rounded-lg overflow-hidden"
          >
            <div
              className="bg-white p-6 cursor-pointer hover:bg-gray-50 transition"
              onClick={() => toggleProject(project.id)}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-gray-900 mb-2">
                    {project.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {project.description}
                  </p>

                  <div className="flex items-center space-x-6 text-sm text-gray-600">
                    <div className="flex items-center space-x-2">
                      <User className="w-4 h-4" />
                      <span>{project.student?.full_name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4" />
                      <span>{new Date(project.started_at).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Award className="w-4 h-4" />
                      <span className="capitalize">{project.status}</span>
                    </div>
                  </div>
                </div>

                <button className="text-gray-400 hover:text-gray-600 transition">
                  {isExpanded ? (
                    <ChevronUp className="w-6 h-6" />
                  ) : (
                    <ChevronDown className="w-6 h-6" />
                  )}
                </button>
              </div>
            </div>

            {isExpanded && (
              <div className="border-t border-gray-200 bg-gray-50 p-6 space-y-6">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">
                    Student Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Name</p>
                      <p className="font-medium text-gray-900">{project.student?.full_name}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Email</p>
                      <p className="font-medium text-gray-900">{project.student?.email}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Registration</p>
                      <p className="font-medium text-gray-900">{project.student?.registration_number}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">
                      Evaluation Milestones
                    </h4>
                    <button
                      onClick={() => setShowMarking(showMarking === project.id ? null : project.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm font-medium"
                    >
                      {showMarking === project.id ? 'Hide Form' : 'Add/Update Marks'}
                    </button>
                  </div>

                  {showMarking === project.id && (
                    <div className="mb-4">
                      <MilestoneMarking
                        projectId={project.id}
                        onSuccess={() => {
                          setShowMarking(null);
                          fetchMilestones(project.id);
                          onUpdate();
                        }}
                      />
                    </div>
                  )}

                  {projectMilestones.length === 0 ? (
                    <p className="text-gray-600 text-sm">No evaluations yet</p>
                  ) : (
                    <div className="space-y-3">
                      {projectMilestones.map((milestone) => (
                        <div
                          key={milestone.id}
                          className="bg-white border border-gray-200 rounded-lg p-4"
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h5 className="font-semibold text-gray-900">
                                {milestone.name.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                              </h5>
                              {milestone.feedback && (
                                <p className="text-sm text-gray-600 mt-2">{milestone.feedback}</p>
                              )}
                            </div>
                            <div className="text-right ml-4">
                              <div className="text-xl font-bold text-blue-600">
                                {milestone.marks}/{milestone.max_marks}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <button
                    onClick={() => setShowChat(showChat === project.id ? null : project.id)}
                    className="w-full flex items-center justify-center space-x-2 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition font-medium"
                  >
                    <MessageSquare className="w-5 h-5" />
                    <span>{showChat === project.id ? 'Hide Chat' : 'Open Chat with Student'}</span>
                  </button>

                  {showChat === project.id && (
                    <div className="mt-4">
                      <ChatInterface projectId={project.id} />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
