import React, { useState, useEffect } from 'react';
import CandidateCard from './CandidateCard.jsx';
import './CandidateRecommendations.css';

const CandidateRecommendations = ({ currentTeam, onAddToTeam }) => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, [currentTeam]);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      // Get all candidates and filter for recommendations
      const response = await fetch('http://localhost:5000/api/candidates');
      const data = await response.json();
      
      // Filter out already selected candidates
      const availableCandidates = data.candidates.filter(
        candidate => !currentTeam.some(teamMember => teamMember.id === candidate.id)
      );

      // Get top performers that complement the current team
      const topCandidates = availableCandidates
        .sort((a, b) => b.score.totalScore - a.score.totalScore)
        .slice(0, 10);

      setRecommendations(topCandidates);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="recommendations-section">
        <h2>Recommended Candidates</h2>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Finding the best candidates for your team...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="recommendations-section">
      <div className="recommendations-header">
        <h2>Recommended Candidates</h2>
        <p>Top performers that would complement your current team</p>
      </div>

      <div className="recommendations-grid">
        {recommendations.slice(0, 6).map(candidate => (
          <CandidateCard
            key={candidate.id}
            candidate={candidate}
            onAddToTeam={onAddToTeam}
            isSelected={false}
            isTeamFull={currentTeam.length >= 5}
          />
        ))}
      </div>

      {recommendations.length === 0 && (
        <div className="no-recommendations">
          <p>No additional recommendations available at this time.</p>
        </div>
      )}
    </div>
  );
};

export default CandidateRecommendations;