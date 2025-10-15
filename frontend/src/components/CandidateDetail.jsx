import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import './CandidateDetail.css';

const CandidateDetail = ({ onAddToTeam, selectedTeam }) => {
  const { id } = useParams();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCandidate();
  }, [id]);

  const fetchCandidate = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:5000/api/candidate/${id}`);
      const data = await response.json();
      setCandidate(data);
    } catch (error) {
      console.error('Error fetching candidate:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="candidate-detail loading">
        <div className="loading-spinner"></div>
        <p>Loading candidate details...</p>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="candidate-detail error">
        <h2>Candidate not found</h2>
        <Link to="/" className="btn btn-primary">Back to Dashboard</Link>
      </div>
    );
  }

  const isSelected = selectedTeam.some(c => c.id === candidate.id);
  const isTeamFull = selectedTeam.length >= 5;

  return (
    <div className="candidate-detail">
      <div className="detail-header">
        <Link to="/" className="back-link">← Back to Dashboard</Link>
        
        <div className="candidate-header">
          <div className="candidate-main-info">
            <h1>{candidate.name}</h1>
            <p className="candidate-location">{candidate.location}</p>
            <div className="contact-info">
              <span>{candidate.email}</span>
              <span>{candidate.phone}</span>
            </div>
          </div>
          
          <div className="candidate-score-large">
            <div className="score-circle">
              <span className="score-number">{candidate.score.totalScore}</span>
              <span className="score-label">/ 100</span>
            </div>
            <div className="score-grade">{candidate.score.grade}</div>
          </div>
        </div>

        <div className="candidate-actions">
          {isSelected ? (
            <button className="btn btn-selected" disabled>
              ✓ Added to Team
            </button>
          ) : (
            <button
              className={`btn btn-primary ${isTeamFull ? 'disabled' : ''}`}
              onClick={() => onAddToTeam(candidate)}
              disabled={isTeamFull}
            >
              {isTeamFull ? 'Team Full' : 'Add to Team'}
            </button>
          )}
        </div>
      </div>

      <div className="detail-content">
        <div className="detail-grid">
          {/* Score Breakdown */}
          <div className="detail-section">
            <h3>Score Breakdown</h3>
            <div className="score-breakdown-detailed">
              {Object.entries(candidate.score.factors).map(([factor, score]) => (
                <div key={factor} className="score-factor-detailed">
                  <div className="factor-info">
                    <span className="factor-name">{factor.charAt(0).toUpperCase() + factor.slice(1)}</span>
                    <span className="factor-score">{Math.round(score)}</span>
                  </div>
                  <div className="factor-bar">
                    <div 
                      className="factor-fill"
                      style={{ 
                        width: `${(score / getMaxScore(factor)) * 100}%`,
                        backgroundColor: getFactorColor(factor)
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Work Experience */}
          <div className="detail-section">
            <h3>Work Experience</h3>
            {candidate.workExperience && candidate.workExperience.length > 0 ? (
              <div className="experience-list">
                {candidate.workExperience.map((exp, index) => (
                  <div key={index} className="experience-item">
                    <div className="experience-header">
                      <h4>{exp.position}</h4>
                      <span className="experience-duration">
                        {exp.startDate} - {exp.endDate}
                      </span>
                    </div>
                    <p className="experience-company">{exp.company}</p>
                    {exp.description && (
                      <p className="experience-description">{exp.description}</p>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-data">No work experience provided</p>
            )}
          </div>

          {/* Education */}
          <div className="detail-section">
            <h3>Education</h3>
            {candidate.education && candidate.education.length > 0 ? (
              <div className="education-list">
                {candidate.education.map((edu, index) => (
                  <div key={index} className="education-item">
                    <h4>{edu.degree}</h4>
                    <p className="education-institution">{edu.institution}</p>
                    <p className="education-year">{edu.graduationYear}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-data">No education information provided</p>
            )}
          </div>

          {/* Skills */}
          <div className="detail-section">
            <h3>Skills</h3>
            {candidate.skills && candidate.skills.length > 0 ? (
              <div className="skills-grid">
                {candidate.skills.map((skill, index) => (
                  <span key={index} className="skill-tag-large">{skill}</span>
                ))}
              </div>
            ) : (
              <p className="no-data">No skills listed</p>
            )}
          </div>

          {/* Additional Info */}
          <div className="detail-section">
            <h3>Additional Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <span className="info-label">Salary Expectation:</span>
                <span className="info-value">{candidate.salaryExpectation || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Availability:</span>
                <span className="info-value">{candidate.availability || 'Not specified'}</span>
              </div>
              <div className="info-item">
                <span className="info-label">Gender:</span>
                <span className="info-value">
                  {candidate.diversity.gender === 'M' ? 'Male' : 
                   candidate.diversity.gender === 'F' ? 'Female' : 'Not specified'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper functions
const getMaxScore = (factor) => {
  const maxScores = {
    education: 25,
    experience: 30,
    skills: 20,
    availability: 10,
    salary: 15
  };
  return maxScores[factor] || 100;
};

const getFactorColor = (factor) => {
  const colors = {
    education: '#3b82f6',
    experience: '#10b981',
    skills: '#f59e0b',
    availability: '#8b5cf6',
    salary: '#ef4444'
  };
  return colors[factor] || '#6b7280';
};

export default CandidateDetail;