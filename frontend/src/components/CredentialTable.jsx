import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import AddCredential from './AddCredential';

const CredentialTable = ({ divId, divName, onBack }) => {
  const [credentials, setCredentials] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({
    siteName: '',
    username: '',
    password: '',
  });
  const token = localStorage.getItem('token');

  const fetchRepo = useCallback(async () => {
    try {
      const res = await axios.get(
        `http://localhost:5000/api/repository/${divId}`,
        {
          headers: { 'x-auth-token': token },
        }
      );
      setCredentials(res.data);
    } catch (err) {
      toast.error('Error loading repository data');
    }
  }, [divId, token]);

  useEffect(() => {
    fetchRepo();
  }, [fetchRepo]);

  const handleEdit = (cred) => {
    setEditId(cred._id);
    setEditData({
      siteName: cred.siteName,
      username: cred.username,
      password: cred.password,
    });
  };

  const saveEdit = async (credId) => {
    try {
      await axios.put(
        `http://localhost:5000/api/repository/${divId}/${credId}`,
        editData,
        {
          headers: { 'x-auth-token': token },
        }
      );
      toast.success('Updated successfully');
      setEditId(null);
      fetchRepo();
    } catch (err) {
      toast.error('Update failed');
    }
  };

  const deleteCred = async (credId) => {
    if (!window.confirm('Are you sure?')) return;
    try {
      await axios.delete(
        `http://localhost:5000/api/repository/${divId}/${credId}`,
        {
          headers: { 'x-auth-token': token },
        }
      );
      toast.info('Credential removed');
      fetchRepo();
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  const filtered = credentials.filter(
    (c) =>
      c.siteName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="repo-view">
      <div className="repo-header">
        <div className="header-left-group">
          <button className="back-btn" onClick={onBack}>
            ← Back
          </button>
          <h2>{divName} Repository</h2>
        </div>

        <div className="search-container">
          <input
            className="search-input"
            placeholder="Search site or user..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <AddCredential divId={divId} onAdded={fetchRepo} />

      <table className="creds-table">
        <thead>
          <tr>
            <th>Site</th>
            <th>Username</th>
            <th>Password</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((cred) => (
            <tr key={cred._id}>
              {editId === cred._id ? (
                <>
                  <td>
                    <input
                      value={editData.siteName}
                      onChange={(e) =>
                        setEditData({ ...editData, siteName: e.target.value })
                      }
                    />
                  </td>
                  <td>
                    <input
                      value={editData.username}
                      onChange={(e) =>
                        setEditData({ ...editData, username: e.target.value })
                      }
                    />
                  </td>
                  <td>
                    <input
                      value={editData.password}
                      onChange={(e) =>
                        setEditData({ ...editData, password: e.target.value })
                      }
                    />
                  </td>
                  <td>
                    <button
                      onClick={() => saveEdit(cred._id)}
                      className="save-btn"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditId(null)}
                      className="cancel-btn"
                    >
                      Cancel
                    </button>
                  </td>
                </>
              ) : (
                <>
                  <td>{cred.siteName}</td>
                  <td>{cred.username}</td>
                  <td>
                    <code>{cred.password}</code>
                  </td>
                  <td>
                    <button
                      onClick={() => handleEdit(cred)}
                      className="edit-btn"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteCred(cred._id)}
                      className="delete-btn"
                    >
                      Delete
                    </button>
                  </td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CredentialTable;
