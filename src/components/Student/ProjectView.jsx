import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import ChatInterface from '../Chat/ChatInterface';
import { MessageSquare, Award, User, Calendar } from 'lucide-react';

export default function ProjectView({ project }) {
  const [milestones, setMilestones] = useState([]);
  const [showChat, setShowChat] = useState(false);

  useEffect(() => {
    fetchMilestones();
  }, [project.id]);

  const fetchMilestones = async () => {
    const { data } = await supabase
      .from('milestones')
      .select('*')
      .eq('project_id', project.id)
      .order('created_at', { ascending: false });

    setMilestones(data || []);
  };

  const getMilestoneName = (name) => {
    const names = {
      internal_round_1: 'Internal Round 1',
      internal_round_2: 'Internal Round 2',
      external: 'External Evaluation',
    };
    return names[name] || name;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6 text-white">
        <h3 className="text-2xl font-bold mb-2">{project.title}</h3>
        <p className="text-blue-100 text-sm">{project.description}</p>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <User className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-xs text-gray-500">Supervisor</p>
              <p className="font-medium text-gray-900">{project.supervisor?.full_name}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <Calendar className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-xs text-gray-500">Started</p>
              <p className="font-medium text-gray-900">
                {new Date(project.started_at).toLocaleDateString()}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
            <Award className="w-5 h-5 text-gray-600" />
            <div>
              <p className="text-xs text-gray-500">Status</p>
              <p className="font-medium text-gray-900 capitalize">{project.status}</p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Award className="w-5 h-5 text-blue-600" />
            <span>Milestones & Grades</span>
          </h4>

          {milestones.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <Award className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-600">No evaluations yet</p>
              <p className="text-sm text-gray-500 mt-1">
                Your supervisor will evaluate your progress at different stages
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {milestones.map((milestone) => (
                <div
                  key={milestone.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-sm transition"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h5 className="font-semibold text-gray-900">
                        {getMilestoneName(milestone.name)}
                      </h5>
                      {milestone.evaluated_at && (
                        <p className="text-xs text-gray-500 mt-1">
                          Evaluated on {new Date(milestone.evaluated_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600">
                        {milestone.marks || 0}/{milestone.max_marks}
                      </div>
                      <p className="text-xs text-gray-500">marks</p>
                    </div>
                  </div>

                  {milestone.feedback && (
                    <div className="mt-3 p-3 bg-blue-50 border border-blue-100 rounded-lg">
                      <p className="text-sm text-gray-700">
                        <span className="font-semibold text-blue-900">Feedback:</span>{' '}
                        {milestone.feedback}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={() => setShowChat(!showChat)}
          className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition font-medium"
        >
          <MessageSquare className="w-5 h-5" />
          <span>{showChat ? 'Hide Chat' : 'Chat with Supervisor'}</span>
        </button>

        {showChat && (
          <div className="mt-6">
            <ChatInterface projectId={project.id} />
          </div>
        )}
      </div>
    </div>
  );
}
