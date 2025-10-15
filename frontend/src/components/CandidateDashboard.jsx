import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import CandidateCard from './CandidateCard.jsx';
import FilterPanel from './FilterPanel.jsx';
import './CandidateDashboard.css';

const CandidateDashboard = ({ onAddToTeam, selectedTeam }) => {
  const [candidates, setCandidates] = useState([]);
  const [filteredCandidates, setFilteredCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    minScore: '',
    skills: '',
    location: '',
    sortBy: 'score'
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [candidatesPerPage, setCandidatesPerPage] = useState(24);

  useEffect(() => {
    fetchCandidates();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [candidates, filters]);

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/candidates');
      const data = await response.json();
      setCandidates(data.candidates);
      setFilteredCandidates(data.candidates);
    } catch (error) {
      console.error('Error fetching candidates:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...candidates];

    // Apply filters
    if (filters.minScore) {
      filtered = filtered.filter(c => c.totalScore >= parseInt(filters.minScore));
    }

    if (filters.skills) {
      const requiredSkills = filters.skills.toLowerCase().split(',').map(s => s.trim());
      filtered = filtered.filter(candidate => 
        requiredSkills.some(skill => 
          candidate.skills && candidate.skills.some(candidateSkill => 
            candidateSkill.toLowerCase().includes(skill)
          )
        )
      );
    }

    if (filters.location) {
      filtered = filtered.filter(candidate => 
        candidate.location && candidate.location.toLowerCase().includes(filters.location.toLowerCase())
      );
    }

    // Apply sorting
    switch (filters.sortBy) {
      case 'score':
        filtered.sort((a, b) => b.totalScore - a.totalScore);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'experience':
        filtered.sort((a, b) => {
          const getExperience = (candidate) => {
            if (!candidate.work_experiences) return 0;
            return candidate.work_experiences.length;
          };
          return getExperience(b) - getExperience(a);
        });
        break;
      default:
        break;
    }

    setFilteredCandidates(filtered);
    setCurrentPage(1);
  };

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
  };

  // Pagination
  const indexOfLastCandidate = currentPage * candidatesPerPage;
  const indexOfFirstCandidate = indexOfLastCandidate - candidatesPerPage;
  const currentCandidates = filteredCandidates.slice(indexOfFirstCandidate, indexOfLastCandidate);
  const totalPages = Math.ceil(filteredCandidates.length / candidatesPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading candidates...</p>
      </div>
    );
  }

  return (
    <div className="candidate-dashboard">
      <div className="dashboard-header">
        <h1>Candidate Pool</h1>
        <div className="dashboard-stats">
          <div className="stat">
            <span className="stat-number">{filteredCandidates.length}</span>
            <span className="stat-label">Total Candidates</span>
          </div>
          <div className="stat">
            <span className="stat-number">
              {filteredCandidates.filter(c => c.totalScore >= 75).length}
            </span>
            <span className="stat-label">Top Performers (A Grade)</span>
          </div>
          <div className="stat">
            <span className="stat-number">{selectedTeam.length}/5</span>
            <span className="stat-label">Team Selected</span>
          </div>
        </div>
      </div>

      <FilterPanel 
        filters={filters}
        onFilterChange={handleFilterChange}
        totalCandidates={candidates.length}
        filteredCount={filteredCandidates.length}
      />

      <div className="pagination-controls">
        <div className="results-info">
          <span>
            Showing {Math.min(currentPage * candidatesPerPage, filteredCandidates.length)} of {filteredCandidates.length} candidates
            {totalPages > 1 && (
              <span> (Page {currentPage} of {totalPages})</span>
            )}
          </span>
        </div>
        <div className="per-page-control">
          <label htmlFor="perPage">Show per page:</label>
          <select 
            id="perPage"
            value={candidatesPerPage}
            onChange={(e) => {
              setCandidatesPerPage(parseInt(e.target.value));
              setCurrentPage(1);
            }}
            className="per-page-select"
          >
            <option value="24">24</option>
            <option value="48">48</option>
            <option value="100">100</option>
            <option value="200">200</option>
            <option value={filteredCandidates.length}>Show All ({filteredCandidates.length})</option>
          </select>
        </div>
      </div>

      <div className="candidates-grid">
        {currentCandidates.map(candidate => (
          <CandidateCard
            key={candidate.email}
            candidate={candidate}
            onAddToTeam={onAddToTeam}
            isSelected={selectedTeam.some(c => c.email === candidate.email)}
            isTeamFull={selectedTeam.length >= 5}
          />
        ))}
      </div>

      {filteredCandidates.length === 0 && !loading && (
        <div className="no-candidates">
          <h3>No candidates match your criteria</h3>
          <p>Try adjusting your filters to see more results.</p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="pagination">
          <button 
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className="pagination-btn"
          >
            Previous
          </button>
          
          <div className="pagination-numbers">
            {[...Array(Math.min(5, totalPages))].map((_, index) => {
              let pageNumber;
              if (totalPages <= 5) {
                pageNumber = index + 1;
              } else if (currentPage <= 3) {
                pageNumber = index + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNumber = totalPages - 4 + index;
              } else {
                pageNumber = currentPage - 2 + index;
              }

              return (
                <button
                  key={pageNumber}
                  onClick={() => paginate(pageNumber)}
                  className={`pagination-number ${currentPage === pageNumber ? 'active' : ''}`}
                >
                  {pageNumber}
                </button>
              );
            })}
          </div>

          <button 
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="pagination-btn"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default CandidateDashboard;