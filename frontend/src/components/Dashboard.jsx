import React, { useEffect, useState } from 'react';
import axios from 'axios';
import CredentialTable from './CredentialTable';

const Dashboard = () => {
  const [data, setData] = useState({ ous: [], divisions: [] });
  const [selectedDiv, setSelectedDiv] = useState(null);
  const token = localStorage.getItem('token');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/units', {
          headers: { 'x-auth-token': token },
        });
        setData(res.data);
      } catch (err) {
        console.error('Error fetching units');
      }
    };
    fetchData();
  }, [token]);

  // If a division is selected, show the table. Otherwise, show the OUs.
  if (selectedDiv) {
    return (
      <CredentialTable
        divId={selectedDiv.id}
        divName={selectedDiv.name}
        onBack={() => setSelectedDiv(null)}
      />
    );
  }

  return (
    <div className="dashboard-grid">
      {data.ous.map((ou) => (
        <div key={ou._id} className="ou-card">
          <h3>{ou.name}</h3>
          <ul>
            {data.divisions
              .filter((div) => div.ouId._id === ou._id)
              .map((div) => (
                <li key={div._id}>
                  <button
                    className="div-link"
                    onClick={() =>
                      setSelectedDiv({ id: div._id, name: div.name })
                    }
                  >
                    {div.name} Repository
                  </button>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default Dashboard;
