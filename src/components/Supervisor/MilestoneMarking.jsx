import { useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Award } from 'lucide-react';

export default function MilestoneMarking({ projectId, onSuccess }) {
  const [formData, setFormData] = useState({
    name: 'internal_round_1',
    marks: '',
    max_marks: '100',
    feedback: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const marks = parseInt(formData.marks);
      const maxMarks = parseInt(formData.max_marks);

      if (marks > maxMarks) {
        setError('Marks cannot exceed maximum marks');
        setLoading(false);
        return;
      }

      const { data: existing } = await supabase
        .from('milestones')
        .select('id')
        .eq('project_id', projectId)
        .eq('name', formData.name)
        .maybeSingle();

      if (existing) {
        const { error: updateError } = await supabase
          .from('milestones')
          .update({
            marks: marks,
            max_marks: maxMarks,
            feedback: formData.feedback,
            evaluated_at: new Date().toISOString(),
          })
          .eq('id', existing.id);

        if (updateError) throw updateError;
      } else {
        const { error: insertError } = await supabase
          .from('milestones')
          .insert([{
            project_id: projectId,
            name: formData.name,
            marks: marks,
            max_marks: maxMarks,
            feedback: formData.feedback,
            evaluated_at: new Date().toISOString(),
          }]);

        if (insertError) throw insertError;
      }

      setFormData({
        name: 'internal_round_1',
        marks: '',
        max_marks: '100',
        feedback: '',
      });
      onSuccess();
    } catch (err) {
      setError(err.message || 'Failed to save milestone');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="flex items-center space-x-2 mb-6">
        <Award className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">
          Evaluate Milestone
        </h3>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Milestone Type
          </label>
          <select
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            required
          >
            <option value="internal_round_1">Internal Round 1</option>
            <option value="internal_round_2">Internal Round 2</option>
            <option value="external">External Evaluation</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Marks Obtained
            </label>
            <input
              type="number"
              min="0"
              value={formData.marks}
              onChange={(e) => setFormData({ ...formData, marks: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="0"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Maximum Marks
            </label>
            <input
              type="number"
              min="1"
              value={formData.max_marks}
              onChange={(e) => setFormData({ ...formData, max_marks: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="100"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Feedback (Optional)
          </label>
          <textarea
            value={formData.feedback}
            onChange={(e) => setFormData({ ...formData, feedback: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            rows="4"
            placeholder="Provide detailed feedback on the student's progress and areas for improvement..."
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 font-medium"
        >
          {loading ? 'Saving...' : 'Save Evaluation'}
        </button>
      </form>
    </div>
  );
}
