import React from 'react';
import './TeamAnalysis.css';

const TeamAnalysis = ({ analysis, team, loading }) => {
  if (loading) {
    return (
      <div className="team-analysis loading">
        <div className="loading-spinner"></div>
        <p>Analyzing team composition...</p>
      </div>
    );
  }

  if (!analysis) return null;

  const getDiversityColor = (score) => {
    if (score >= 70) return '#10b981'; // Green
    if (score >= 50) return '#f59e0b'; // Yellow
    return '#ef4444'; // Red
  };

  const getScoreColor = (score, maxScore) => {
    const percentage = (score / maxScore) * 100;
    if (percentage >= 85) return '#10b981';
    if (percentage >= 70) return '#3b82f6';
    if (percentage >= 60) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="team-analysis">
      <h2>Team Analysis</h2>
      
      {/* Overall Metrics */}
      <div className="analysis-grid">
        <div className="metric-card">
          <div className="metric-header">
            <h3>Team Score</h3>
            <div 
              className="metric-score"
              style={{ color: getScoreColor(analysis.averageScore, 100) }}
            >
              {Math.round(analysis.averageScore)}/100
            </div>
          </div>
          <div className="metric-details">
            <p>Total: {analysis.totalScore}/500</p>
            <p>Average per member: {Math.round(analysis.averageScore)}</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-header">
            <h3>Diversity Score</h3>
            <div 
              className="metric-score"
              style={{ color: getDiversityColor(analysis.diversityScore.overallDiversityScore) }}
            >
              {analysis.diversityScore.overallDiversityScore}/100
            </div>
          </div>
          <div className="metric-details">
            <p>Gender: {analysis.diversityScore.genderDiversity} types</p>
            <p>Geographic: {analysis.diversityScore.geographicDiversity} locations</p>
            <p>Educational: {analysis.diversityScore.educationalDiversity} institutions</p>
          </div>
        </div>
      </div>

      {/* Team Composition */}
      <div className="composition-section">
        <h3>Team Composition</h3>
        
        <div className="composition-grid">
          {/* Seniority Distribution */}
          <div className="composition-card">
            <h4>Experience Levels</h4>
            <div className="composition-chart">
              {analysis.composition.seniority.map((level, index) => (
                <div key={index} className="seniority-item">
                  <span className="member-name">{team[index]?.name.split(' ')[0]}</span>
                  <span className={`seniority-badge ${level.toLowerCase().replace('/', '-')}`}>
                    {level}
                  </span>
                  <span className="experience-years">
                    {analysis.composition.experienceRange[index]} years
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Skills Coverage */}
          <div className="composition-card">
            <h4>Skills Coverage</h4>
            <div className="skills-coverage">
              {analysis.composition.skillsCoverage.slice(0, 10).map((skill, index) => (
                <div key={index} className="skill-coverage-item">
                  <div className="skill-info">
                    <span className="skill-name">{skill.skill}</span>
                    <span className="skill-count">{skill.count} member{skill.count > 1 ? 's' : ''}</span>
                  </div>
                  <div className="skill-bar">
                    <div 
                      className="skill-fill"
                      style={{ 
                        width: `${(skill.count / team.length) * 100}%`,
                        backgroundColor: skill.count >= 3 ? '#10b981' : skill.count >= 2 ? '#f59e0b' : '#6b7280'
                      }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {analysis.recommendations && analysis.recommendations.length > 0 && (
        <div className="recommendations-section">
          <h3>Recommendations</h3>
          <div className="recommendations-list">
            {analysis.recommendations.map((rec, index) => (
              <div key={index} className={`recommendation-item ${rec.type}`}>
                <div className="recommendation-icon">
                  {rec.type === 'diversity' && '👥'}
                  {rec.type === 'skills' && '🛠️'}
                  {rec.type === 'experience' && '📈'}
                </div>
                <div className="recommendation-content">
                  <span className="recommendation-type">{rec.type.toUpperCase()}</span>
                  <p className="recommendation-message">{rec.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Team Statistics */}
      <div className="statistics-section">
        <h3>Detailed Statistics</h3>
        <div className="stats-grid">
          <div className="stat-item">
            <span className="stat-label">Average Salary Expectation</span>
            <span className="stat-value">
              ${Math.round(team.reduce((sum, member) => {
                const salary = parseInt(member.salaryExpectation?.replace(/[^0-9]/g, '') || '0');
                return sum + salary;
              }, 0) / team.length).toLocaleString()}
            </span>
          </div>
          
          <div className="stat-item">
            <span className="stat-label">Immediately Available</span>
            <span className="stat-value">
              {team.filter(member => 
                member.availability?.toLowerCase().includes('immediate')
              ).length}/{team.length}
            </span>
          </div>
          
          <div className="stat-item">
            <span className="stat-label">Advanced Degrees</span>
            <span className="stat-value">
              {team.filter(member => 
                member.education?.some(edu => 
                  edu.degree?.toLowerCase().includes('master') || 
                  edu.degree?.toLowerCase().includes('phd') ||
                  edu.degree?.toLowerCase().includes('mba')
                )
              ).length}/{team.length}
            </span>
          </div>
          
          <div className="stat-item">
            <span className="stat-label">Leadership Experience</span>
            <span className="stat-value">
              {team.filter(member => 
                member.workExperience?.some(exp => 
                  exp.position?.toLowerCase().includes('lead') ||
                  exp.position?.toLowerCase().includes('senior') ||
                  exp.position?.toLowerCase().includes('manager')
                )
              ).length}/{team.length}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamAnalysis;