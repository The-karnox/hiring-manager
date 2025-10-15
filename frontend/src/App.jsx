import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import CandidateDashboard from './components/CandidateDashboard.jsx';
import Analytics from './components/Analytics.jsx';
import TeamBuilder from './components/TeamBuilder.jsx';
import CandidateDetail from './components/CandidateDetail.jsx';
import './App.css';

function App() {
  const [selectedTeam, setSelectedTeam] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    // Load analytics data on app start
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/analytics');
      const data = await response.json();
      setAnalytics(data);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const addToTeam = (candidate) => {
    if (selectedTeam.length < 5 && !selectedTeam.find(c => c.id === candidate.id)) {
      setSelectedTeam([...selectedTeam, candidate]);
    }
  };

  const removeFromTeam = (candidateId) => {
    setSelectedTeam(selectedTeam.filter(c => c.id !== candidateId));
  };

  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <h1 className="nav-title">🚀 Startup Hiring Hub</h1>
            <div className="nav-links">
              <Link to="/" className="nav-link">Candidates</Link>
              <Link to="/analytics" className="nav-link">Analytics</Link>
              <Link to="/team-builder" className="nav-link">
                Team Builder {selectedTeam.length > 0 && <span className="team-count">({selectedTeam.length})</span>}
              </Link>
            </div>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route 
              path="/" 
              element={
                <CandidateDashboard 
                  onAddToTeam={addToTeam} 
                  selectedTeam={selectedTeam}
                />
              } 
            />
            <Route 
              path="/analytics" 
              element={<Analytics analytics={analytics} />} 
            />
            <Route 
              path="/team-builder" 
              element={
                <TeamBuilder 
                  selectedTeam={selectedTeam}
                  onRemoveFromTeam={removeFromTeam}
                  onAddToTeam={addToTeam}
                />
              } 
            />
            <Route 
              path="/candidate/:id" 
              element={
                <CandidateDetail 
                  onAddToTeam={addToTeam}
                  selectedTeam={selectedTeam}
                />
              } 
            />
          </Routes>
        </main>

        {/* Floating Team Summary */}
        {selectedTeam.length > 0 && (
          <div className="floating-team-summary">
            <div className="team-summary-content">
              <h3>Selected Team ({selectedTeam.length}/5)</h3>
              <div className="team-members-mini">
                {selectedTeam.map(candidate => (
                  <div key={candidate.id} className="team-member-mini">
                    <span className="member-name">{candidate.name.split(' ')[0]}</span>
                    <span className="member-score">{candidate.score.totalScore}</span>
                  </div>
                ))}
              </div>
              <Link to="/team-builder" className="view-team-btn">
                View Full Team
              </Link>
            </div>
          </div>
        )}
      </div>
    </Router>
  );
}

export default App;