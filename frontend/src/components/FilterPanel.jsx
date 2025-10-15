import React from 'react';
import './FilterPanel.css';

const FilterPanel = ({ filters, onFilterChange, totalCandidates, filteredCount }) => {
  const handleInputChange = (field, value) => {
    onFilterChange({
      ...filters,
      [field]: value
    });
  };

  const clearFilters = () => {
    onFilterChange({
      minScore: '',
      skills: '',
      location: '',
      sortBy: 'score'
    });
  };

  const hasActiveFilters = filters.minScore || filters.skills || filters.location;

  return (
    <div className="filter-panel">
      <div className="filter-header">
        <h3>Filters & Search</h3>
        {hasActiveFilters && (
          <button onClick={clearFilters} className="clear-filters-btn">
            Clear All Filters
          </button>
        )}
      </div>

      <div className="filter-grid">
        <div className="filter-group">
          <label htmlFor="minScore">Minimum Score</label>
          <select 
            id="minScore"
            value={filters.minScore}
            onChange={(e) => handleInputChange('minScore', e.target.value)}
            className="filter-select"
          >
            <option value="">Any Score</option>
            <option value="85">A+ (85+)</option>
            <option value="75">A (75+)</option>
            <option value="65">B+ (65+)</option>
            <option value="55">B (55+)</option>
            <option value="45">C+ (45+)</option>
          </select>
        </div>

        <div className="filter-group">
          <label htmlFor="skills">Skills (comma-separated)</label>
          <input
            id="skills"
            type="text"
            placeholder="e.g., React, Python, AWS"
            value={filters.skills}
            onChange={(e) => handleInputChange('skills', e.target.value)}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label htmlFor="location">Location</label>
          <input
            id="location"
            type="text"
            placeholder="e.g., San Francisco, New York"
            value={filters.location}
            onChange={(e) => handleInputChange('location', e.target.value)}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <label htmlFor="sortBy">Sort By</label>
          <select 
            id="sortBy"
            value={filters.sortBy}
            onChange={(e) => handleInputChange('sortBy', e.target.value)}
            className="filter-select"
          >
            <option value="score">Score (Highest First)</option>
            <option value="name">Name (A-Z)</option>
            <option value="experience">Experience Level</option>
          </select>
        </div>
      </div>

      <div className="filter-results">
        <p>
          Showing <strong>{filteredCount.toLocaleString()}</strong> of{' '}
          <strong>{totalCandidates.toLocaleString()}</strong> candidates
          {hasActiveFilters && (
            <span className="filtered-indicator"> (filtered)</span>
          )}
        </p>
      </div>

      {/* Quick Filter Tags */}
      <div className="quick-filters">
        <h4>Quick Filters</h4>
        <div className="quick-filter-tags">
          <button 
            className={`quick-filter-tag ${filters.minScore === '85' ? 'active' : ''}`}
            onClick={() => handleInputChange('minScore', filters.minScore === '85' ? '' : '85')}
          >
            Top Performers (A+)
          </button>
          <button 
            className={`quick-filter-tag ${filters.skills.includes('react') ? 'active' : ''}`}
            onClick={() => {
              const currentSkills = filters.skills.toLowerCase();
              if (currentSkills.includes('react')) {
                handleInputChange('skills', currentSkills.replace(/react,?\s?/gi, '').trim());
              } else {
                const newSkills = filters.skills ? `${filters.skills}, React` : 'React';
                handleInputChange('skills', newSkills);
              }
            }}
          >
            React Developers
          </button>
          <button 
            className={`quick-filter-tag ${filters.skills.includes('python') ? 'active' : ''}`}
            onClick={() => {
              const currentSkills = filters.skills.toLowerCase();
              if (currentSkills.includes('python')) {
                handleInputChange('skills', currentSkills.replace(/python,?\s?/gi, '').trim());
              } else {
                const newSkills = filters.skills ? `${filters.skills}, Python` : 'Python';
                handleInputChange('skills', newSkills);
              }
            }}
          >
            Python Developers
          </button>
          <button 
            className={`quick-filter-tag ${filters.skills.includes('aws') ? 'active' : ''}`}
            onClick={() => {
              const currentSkills = filters.skills.toLowerCase();
              if (currentSkills.includes('aws')) {
                handleInputChange('skills', currentSkills.replace(/aws,?\s?/gi, '').trim());
              } else {
                const newSkills = filters.skills ? `${filters.skills}, AWS` : 'AWS';
                handleInputChange('skills', newSkills);
              }
            }}
          >
            Cloud/AWS
          </button>
          <button 
            className={`quick-filter-tag ${filters.location.toLowerCase().includes('san francisco') ? 'active' : ''}`}
            onClick={() => {
              if (filters.location.toLowerCase().includes('san francisco')) {
                handleInputChange('location', '');
              } else {
                handleInputChange('location', 'San Francisco');
              }
            }}
          >
            San Francisco
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;