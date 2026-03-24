import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const AddCredential = ({ divId, onAdded }) => {
  const resourceOptions = [
    'GitHub',
    'AWS Console',
    'Jira',
    'Slack',
    'Company Email',
    'Internal Wiki',
    'Staging Server',
  ];

  const [formData, setFormData] = useState({
    siteName: '',
    username: '',
    password: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.siteName) {
      toast.error('Please select a resource');
      return;
    }

    const token = localStorage.getItem('token');
    try {
      await axios.post(
        `http://localhost:5000/api/repository/${divId}/add`,
        formData,
        { headers: { 'x-auth-token': token } }
      );
      toast.success('Credential added successfully!');
      setFormData({ siteName: '', username: '', password: '' });
      onAdded();
    } catch (err) {
      toast.error('Failed to add credential');
    }
  };

  return (
    <div className="add-credential-box">
      <h4>Add New Resource</h4>
      <form onSubmit={handleSubmit} className="add-form">
        <select
          value={formData.siteName}
          onChange={(e) =>
            setFormData({ ...formData, siteName: e.target.value })
          }
          required
        >
          <option value="">-- Select Resource --</option>
          {resourceOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Username"
          value={formData.username}
          onChange={(e) =>
            setFormData({ ...formData, username: e.target.value })
          }
          required
        />
        <input
          type="text"
          placeholder="Password"
          value={formData.password}
          onChange={(e) =>
            setFormData({ ...formData, password: e.target.value })
          }
          required
        />
        <button type="submit" className="add-btn">
          Save Credential
        </button>
      </form>
    </div>
  );
};

export default AddCredential;
