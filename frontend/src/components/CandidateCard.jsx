import React from 'react';
import { useNavigate } from 'react-router-dom';
import './CandidateCard.css';

const CandidateCard = ({ candidate, onAddToTeam, isSelected, isTeamFull }) => {
  const navigate = useNavigate();

  const getScoreColor = (score) => {
    if (score >= 85) return '#10b981';
    if (score >= 75) return '#3b82f6';
    if (score >= 65) return '#f59e0b';
    if (score >= 55) return '#ef4444';
    return '#6b7280';
  };

  const getEducationLevel = () => {
    if (!candidate.education) return 'No education data';
    
    if (candidate.education.highest_level) {
      return candidate.education.highest_level;
    }
    
    return 'No education data';
  };

  const getExperienceYears = () => {
    if (!candidate.work_experiences || candidate.work_experiences.length === 0) return 0;
    return candidate.work_experiences.length;
  };

  const formatSalary = (salaryData) => {
    if (!salaryData) return 'Not specified';
    
    if (typeof salaryData === 'object') {
      const values = Object.values(salaryData);
      if (values.length > 0) {
        return values[0].toString();
      }
    }
    
    return 'Not specified';
  };

  const handleViewDetails = () => {
    navigate(`/candidate/${candidate.email}`, { state: { candidate } });
  };

  const skills = candidate.skills || [];
  const displaySkills = skills.slice(0, 4);
  const experienceYears = getExperienceYears();
  const educationLevel = getEducationLevel();
  const availability = candidate.work_availability ? candidate.work_availability.join(', ') : 'Not specified';
  const salary = formatSalary(candidate.annual_salary_expectation);

  return (
    <div className="candidate-card">
      <div className="candidate-header">
        <div className="candidate-basic-info">
          <h3 className="candidate-name">{candidate.name}</h3>
          <p className="candidate-location">{candidate.location}</p>
          <p className="candidate-email">{candidate.email}</p>
        </div>
        <div className="candidate-score">
          <div 
            className="score-circle"
            style={{ borderColor: getScoreColor(candidate.totalScore) }}
          >
            <span style={{ color: getScoreColor(candidate.totalScore) }}>
              {Math.round(candidate.totalScore || 0)}
            </span>
          </div>
        </div>
      </div>

      <div className="candidate-details">
        <div className="detail-row">
          <span className="detail-label">Experience:</span>
          <span className="detail-value">{experienceYears} roles</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Education:</span>
          <span className="detail-value">{educationLevel}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Availability:</span>
          <span className="detail-value">{availability}</span>
        </div>
        <div className="detail-row">
          <span className="detail-label">Salary:</span>
          <span className="detail-value">{salary}</span>
        </div>
      </div>

      {displaySkills.length > 0 && (
        <div className="candidate-skills">
          <div className="skills-container">
            {displaySkills.map((skill, index) => (
              <span key={index} className="skill-tag">
                {skill}
              </span>
            ))}
            {skills.length > 4 && (
              <span className="skill-more">+{skills.length - 4} more</span>
            )}
          </div>
        </div>
      )}

      <div className="candidate-actions">
        <button 
          className="btn btn-secondary"
          onClick={handleViewDetails}
        >
          View Details
        </button>
        {onAddToTeam && (
          <button 
            className={`btn ${isSelected ? 'btn-selected' : 'btn-primary'}`}
            onClick={() => onAddToTeam(candidate)}
            disabled={!isSelected && isTeamFull}
          >
            {isSelected ? 'Selected' : isTeamFull ? 'Team Full' : 'Add to Team'}
          </button>
        )}
      </div>
    </div>
  );
};

export default CandidateCard;
