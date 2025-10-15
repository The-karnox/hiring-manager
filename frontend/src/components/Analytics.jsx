import React from 'react';
import './Analytics.css';

const Analytics = ({ analytics }) => {
  if (!analytics) {
    return (
      <div className="analytics loading">
        <div className="loading-spinner"></div>
        <p>Loading analytics...</p>
      </div>
    );
  }

  const topSkills = Object.entries(analytics.skillsDistribution)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 15);

  const topLocations = Object.entries(analytics.locationDistribution)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10);

  const genderData = Object.entries(analytics.genderDistribution);

  return (
    <div className="analytics">
      <div className="analytics-header">
        <h1>Candidate Pool Analytics</h1>
        <p>Insights and statistics from your applicant pool</p>
      </div>

      {/* Overview Cards */}
      <div className="overview-cards">
        <div className="overview-card">
          <div className="card-icon">👥</div>
          <div className="card-content">
            <h3>{analytics.totalCandidates.toLocaleString()}</h3>
            <p>Total Candidates</p>
          </div>
        </div>
        
        <div className="overview-card">
          <div className="card-icon">⭐</div>
          <div className="card-content">
            <h3>{Math.round(analytics.averageScore)}</h3>
            <p>Average Score</p>
          </div>
        </div>
        
        <div className="overview-card">
          <div className="card-icon">🏆</div>
          <div className="card-content">
            <h3>{analytics.scoreDistribution['A+ (85-100)'] + analytics.scoreDistribution['A (75-84)']}</h3>
            <p>A-Grade Candidates</p>
          </div>
        </div>
        
        <div className="overview-card">
          <div className="card-icon">🌍</div>
          <div className="card-content">
            <h3>{Object.keys(analytics.locationDistribution).length}</h3>
            <p>Different Locations</p>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="charts-grid">
        {/* Score Distribution */}
        <div className="chart-card">
          <h3>Score Distribution</h3>
          <div className="score-distribution">
            {Object.entries(analytics.scoreDistribution).map(([grade, count]) => (
              <div key={grade} className="score-bar-container">
                <div className="score-label">{grade}</div>
                <div className="score-bar">
                  <div 
                    className={`score-fill grade-${grade.split(' ')[0].toLowerCase()}`}
                    style={{ 
                      width: `${(count / analytics.totalCandidates) * 100}%`,
                      minWidth: count > 0 ? '20px' : '0'
                    }}
                  ></div>
                  <span className="score-count">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Skills */}
        <div className="chart-card">
          <h3>Most In-Demand Skills</h3>
          <div className="skills-chart">
            {topSkills.map(([skill, count], index) => (
              <div key={skill} className="skill-bar-container">
                <div className="skill-rank">#{index + 1}</div>
                <div className="skill-info">
                  <div className="skill-name">{skill}</div>
                  <div className="skill-bar">
                    <div 
                      className="skill-fill"
                      style={{ 
                        width: `${(count / topSkills[0][1]) * 100}%`,
                        backgroundColor: getSkillColor(skill)
                      }}
                    ></div>
                    <span className="skill-count">{count} candidates</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Location Distribution */}
        <div className="chart-card">
          <h3>Geographic Distribution</h3>
          <div className="location-chart">
            {topLocations.map(([location, count]) => (
              <div key={location} className="location-item">
                <div className="location-info">
                  <span className="location-name">{location}</span>
                  <span className="location-percentage">
                    {Math.round((count / analytics.totalCandidates) * 100)}%
                  </span>
                </div>
                <div className="location-bar">
                  <div 
                    className="location-fill"
                    style={{ width: `${(count / topLocations[0][1]) * 100}%` }}
                  ></div>
                </div>
                <span className="location-count">{count} candidates</span>
              </div>
            ))}
          </div>
        </div>

        {/* Gender Diversity */}
        <div className="chart-card">
          <h3>Gender Distribution</h3>
          <div className="gender-chart">
            <div className="gender-pie">
              {genderData.map(([gender, count]) => (
                <div key={gender} className="gender-segment">
                  <div className="gender-info">
                    <div className="gender-dot" style={{ backgroundColor: getGenderColor(gender) }}></div>
                    <span className="gender-label">
                      {gender === 'M' ? 'Male' : gender === 'F' ? 'Female' : 'Unknown'}
                    </span>
                  </div>
                  <div className="gender-stats">
                    <span className="gender-count">{count}</span>
                    <span className="gender-percentage">
                      ({Math.round((count / analytics.totalCandidates) * 100)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Top Candidates Preview */}
        <div className="chart-card full-width">
          <h3>Top 20 Candidates</h3>
          <div className="top-candidates-table">
            <div className="table-header">
              <span>Rank</span>
              <span>Name</span>
              <span>Score</span>
              <span>Grade</span>
              <span>Location</span>
              <span>Key Skills</span>
            </div>
            <div className="table-body">
              {analytics.topCandidates.map((candidate, index) => (
                <div key={candidate.id} className="table-row">
                  <span className="rank">#{index + 1}</span>
                  <span className="name">{candidate.name}</span>
                  <span className="score">{candidate.score}</span>
                  <span className={`grade grade-${candidate.grade.toLowerCase().replace('+', 'plus')}`}>
                    {candidate.grade}
                  </span>
                  <span className="location">{candidate.location}</span>
                  <span className="skills">
                    {candidate.skills.slice(0, 3).join(', ')}
                    {candidate.skills.length > 3 && ` +${candidate.skills.length - 3}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Insights Panel */}
      <div className="insights-panel">
        <h3>Key Insights</h3>
        <div className="insights-grid">
          <div className="insight-card">
            <div className="insight-icon">📊</div>
            <div className="insight-content">
              <h4>Quality Distribution</h4>
              <p>
                {Math.round(((analytics.scoreDistribution['A+ (85-100)'] + analytics.scoreDistribution['A (75-84)']) / analytics.totalCandidates) * 100)}% 
                of candidates are A-grade performers, indicating a strong applicant pool.
              </p>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-icon">🛠️</div>
            <div className="insight-content">
              <h4>Skills Landscape</h4>
              <p>
                Top skills are {topSkills.slice(0, 3).map(([skill]) => skill).join(', ')}, 
                showing strong technical alignment with startup needs.
              </p>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-icon">🌎</div>
            <div className="insight-content">
              <h4>Geographic Spread</h4>
              <p>
                Candidates from {Object.keys(analytics.locationDistribution).length} different locations 
                provide good geographic diversity options.
              </p>
            </div>
          </div>

          <div className="insight-card">
            <div className="insight-icon">⚖️</div>
            <div className="insight-content">
              <h4>Diversity Opportunity</h4>
              <p>
                Gender distribution: {genderData.map(([gender, count]) => 
                  `${gender === 'M' ? 'Male' : gender === 'F' ? 'Female' : 'Unknown'}: ${Math.round((count / analytics.totalCandidates) * 100)}%`
                ).join(', ')}.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper functions
const getSkillColor = (skill) => {
  const colors = {
    'javascript': '#f7df1e',
    'python': '#3776ab',
    'react': '#61dafb',
    'node.js': '#339933',
    'aws': '#ff9900',
    'docker': '#2496ed',
    'kubernetes': '#326ce5',
    'typescript': '#3178c6',
    'java': '#ed8b00',
    'sql': '#336791'
  };
  
  return colors[skill.toLowerCase()] || '#6b7280';
};

const getGenderColor = (gender) => {
  const colors = {
    'M': '#3b82f6',
    'F': '#ec4899',
    'Unknown': '#6b7280'
  };
  
  return colors[gender] || '#6b7280';
};

export default Analytics;