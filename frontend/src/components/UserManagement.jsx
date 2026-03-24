import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const token = localStorage.getItem('token');

  const loadData = async () => {
    try {
      const userRes = await axios.get('http://localhost:5000/api/users', {
        headers: { 'x-auth-token': token },
      });
      const unitRes = await axios.get('http://localhost:5000/api/units', {
        headers: { 'x-auth-token': token },
      });
      setUsers(userRes.data);
      setDivisions(unitRes.data.divisions);
    } catch (err) {
      toast.error('Failed to load data');
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const handleAssign = async (userId, divId) => {
    if (!divId) return;
    try {
      await axios.put(
        `http://localhost:5000/api/users/${userId}/assign`,
        { divisionId: divId },
        { headers: { 'x-auth-token': token } }
      );
      toast.success('Access granted');
      loadData();
    } catch (err) {
      toast.error('Assignment failed');
    }
  };

  const handleRemove = async (userId, divId) => {
    if (!divId) return;
    if (window.confirm('Remove this division access?')) {
      try {
        await axios.put(
          `http://localhost:5000/api/users/${userId}/unassign`,
          { divisionId: divId },
          { headers: { 'x-auth-token': token } }
        );
        toast.info('Access removed');
        loadData();
      } catch (err) {
        toast.error('Removal failed');
      }
    }
  };

  const updateRole = async (userId, newRole) => {
    try {
      await axios.put(
        `http://localhost:5000/api/users/${userId}/role`,
        { role: newRole },
        { headers: { 'x-auth-token': token } }
      );
      toast.success('Role updated');
      loadData();
    } catch (err) {
      toast.error('Update failed');
    }
  };

  const filteredUsers = users.filter((u) =>
    u.username.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div className="repo-view">
      <div className="repo-header">
        <h2>User Access Management</h2>
        <div className="search-container">
          <input
            type="text"
            className="search-input"
            placeholder="Search employees..."
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
          />
        </div>
      </div>

      <table className="creds-table">
        <thead>
          <tr>
            <th>Username</th>
            <th>Role</th>
            <th>Current Access (Select to Remove)</th>
            <th>Add New Access</th>
          </tr>
        </thead>
        <tbody>
          {filteredUsers.map((u) => (
            <tr key={u._id}>
              <td>{u.username}</td>
              <td>
                <select
                  className="role-select"
                  onChange={(e) => updateRole(u._id, e.target.value)}
                  defaultValue={u.role}
                >
                  <option value="Normal">Normal</option>
                  <option value="Admin">Admin</option>
                </select>
              </td>
              <td>
                <select
                  className="assign-select remove-mode"
                  value=""
                  onChange={(e) => handleRemove(u._id, e.target.value)}
                >
                  <option value="">
                    {u.assignedDivisions.length} Divisions Assigned ▼
                  </option>
                  {u.assignedDivisions.map((assignedId) => {
                    const div = divisions.find((d) => d._id === assignedId);
                    return div ? (
                      <option key={assignedId} value={assignedId}>
                        Remove: {div.name} ({div.ouId?.name})
                      </option>
                    ) : null;
                  })}
                </select>
              </td>
              <td>
                <select
                  className="assign-select"
                  onChange={(e) => handleAssign(u._id, e.target.value)}
                  value=""
                >
                  <option value="">-- Select to Assign --</option>
                  {divisions
                    .filter((d) => !u.assignedDivisions.includes(d._id))
                    .map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name} | {d.ouId?.name}
                      </option>
                    ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default UserManagement;
