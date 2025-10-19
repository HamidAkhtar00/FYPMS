import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Shield, Check, X } from 'lucide-react';

export default function PermissionManagement() {
  const [permissions, setPermissions] = useState([]);
  const [rolePermissions, setRolePermissions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);

    const { data: permsData } = await supabase
      .from('permissions')
      .select('*')
      .order('name');

    const { data: rolePermsData } = await supabase
      .from('role_permissions')
      .select('*');

    setPermissions(permsData || []);
    setRolePermissions(rolePermsData || []);
    setLoading(false);
  };

  const hasPermission = (role, permissionId) => {
    const rp = rolePermissions.find(
      (rp) => rp.role === role && rp.permission_id === permissionId
    );
    return rp?.enabled || false;
  };

  const togglePermission = async (role, permissionId) => {
    const existing = rolePermissions.find(
      (rp) => rp.role === role && rp.permission_id === permissionId
    );

    if (existing) {
      await supabase
        .from('role_permissions')
        .update({ enabled: !existing.enabled, updated_at: new Date().toISOString() })
        .eq('id', existing.id);
    } else {
      await supabase
        .from('role_permissions')
        .insert([{
          role,
          permission_id: permissionId,
          enabled: true,
        }]);
    }

    fetchData();
  };

  const roles = ['student', 'supervisor', 'admin'];

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Permission Management</h2>
        <p className="text-gray-600 text-sm">
          Control which roles have access to specific features and actions
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Permission
                </th>
                {roles.map((role) => (
                  <th
                    key={role}
                    className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {role}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {permissions.map((permission) => (
                <tr key={permission.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-start space-x-3">
                      <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-900">{permission.name}</p>
                        <p className="text-sm text-gray-500">{permission.description}</p>
                      </div>
                    </div>
                  </td>
                  {roles.map((role) => {
                    const enabled = hasPermission(role, permission.id);
                    return (
                      <td key={role} className="px-6 py-4 text-center">
                        <button
                          onClick={() => togglePermission(role, permission.id)}
                          className={`inline-flex items-center justify-center w-12 h-12 rounded-lg transition ${
                            enabled
                              ? 'bg-green-100 text-green-600 hover:bg-green-200'
                              : 'bg-red-100 text-red-600 hover:bg-red-200'
                          }`}
                        >
                          {enabled ? (
                            <Check className="w-6 h-6" />
                          ) : (
                            <X className="w-6 h-6" />
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-sm text-blue-800">
          <span className="font-semibold">Note:</span> Changes to permissions take effect immediately.
          Users will need to refresh their page to see updated permissions.
        </p>
      </div>
    </div>
  );
}
