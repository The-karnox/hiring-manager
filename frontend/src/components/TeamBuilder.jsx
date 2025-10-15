import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import TeamAnalysis from './TeamAnalysis.jsx';
import CandidateRecommendations from './CandidateRecommendations.jsx';
import './TeamBuilder.css';

const TeamBuilder = ({ selectedTeam, onRemoveFromTeam, onAddToTeam }) => {
  const [teamAnalysis, setTeamAnalysis] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (selectedTeam.length > 0) {
      analyzeTeam();
    } else {
      setTeamAnalysis(null);
      setRecommendations([]);
    }
  }, [selectedTeam]);

  const analyzeTeam = async () => {
    if (selectedTeam.length === 0) return;

    try {
      setLoading(true);
      const response = await fetch('http://localhost:5000/api/select-team', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          candidateIds: selectedTeam.map(c => c.id),
          criteria: {
            diversityWeight: 0.3,
            skillsWeight: 0.4,
            experienceWeight: 0.3
          }
        }),
      });

      const data = await response.json();
      setTeamAnalysis(data.analysis);
    } catch (error) {
      console.error('Error analyzing team:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateFinalReport = () => {
    if (!teamAnalysis || selectedTeam.length !== 5) return null;

    const report = {
      team: selectedTeam,
      analysis: teamAnalysis,
      justifications: selectedTeam.map(candidate => ({
        candidate,
        reasons: generateJustification(candidate, selectedTeam, teamAnalysis)
      }))
    };

    return report;
  };

  const generateJustification = (candidate, team, analysis) => {
    const reasons = [];

    // Score-based reasoning
    if (candidate.score.totalScore >= 85) {
      reasons.push(`Exceptional candidate with A+ rating (${candidate.score.totalScore}/100)`);
    } else if (candidate.score.totalScore >= 75) {
      reasons.push(`Strong performer with A rating (${candidate.score.totalScore}/100)`);
    } else if (candidate.score.totalScore >= 65) {
      reasons.push(`Solid candidate with B+ rating (${candidate.score.totalScore}/100)`);
    }

    // Experience-based reasoning
    const experienceYears = candidate.workExperience ? 
      candidate.workExperience.reduce((total, exp) => {
        const startDate = new Date(exp.startDate);
        const endDate = exp.endDate === 'Present' ? new Date() : new Date(exp.endDate);
        return total + ((endDate - startDate) / (1000 * 60 * 60 * 24 * 365));
      }, 0) : 0;

    if (experienceYears >= 5) {
      reasons.push(`Senior-level experience (${Math.round(experienceYears)} years)`);
    } else if (experienceYears >= 2) {
      reasons.push(`Solid mid-level experience (${Math.round(experienceYears)} years)`);
    }

    // Skills-based reasoning
    if (candidate.skills) {
      const techSkills = candidate.skills.filter(skill => 
        ['React', 'Python', 'JavaScript', 'Node.js', 'AWS', 'Docker', 'Kubernetes'].some(tech => 
          skill.toLowerCase().includes(tech.toLowerCase())
        )
      );
      
      if (techSkills.length >= 3) {
        reasons.push(`Strong technical skill set: ${techSkills.slice(0, 3).join(', ')}`);
      }
    }

    // Diversity-based reasoning
    const genderCounts = team.reduce((acc, member) => {
      acc[member.diversity.gender] = (acc[member.diversity.gender] || 0) + 1;
      return acc;
    }, {});

    if (Object.keys(genderCounts).length > 1) {
      reasons.push('Contributes to team gender diversity');
    }

    // Location diversity
    const locations = [...new Set(team.map(m => m.location))];
    if (locations.length > 1) {
      reasons.push(`Adds geographic diversity from ${candidate.location}`);
    }

    // Education diversity
    if (candidate.education && candidate.education.length > 0) {
      const hasTopTierEducation = candidate.education.some(edu => 
        ['MIT', 'Stanford', 'Harvard', 'UC Berkeley', 'Caltech'].includes(edu.institution)
      );
      if (hasTopTierEducation) {
        reasons.push('Top-tier educational background');
      }
    }

    // Availability
    if (candidate.availability && candidate.availability.toLowerCase().includes('immediate')) {
      reasons.push('Immediately available to start');
    }

    return reasons.slice(0, 4); // Limit to 4 key reasons
  };

  const exportTeamReport = () => {
    const report = generateFinalReport();
    if (!report) return;

    const reportText = `
STARTUP HIRING DECISION REPORT
==============================

SELECTED TEAM OF 5:

${report.justifications.map((item, index) => `
${index + 1}. ${item.candidate.name}
   Score: ${item.candidate.score.totalScore}/100 (${item.candidate.score.grade})
   Location: ${item.candidate.location}
   Experience: ${item.candidate.workExperience ? item.candidate.workExperience.length : 0} positions
   
   Why chosen:
   ${item.reasons.map(reason => `   • ${reason}`).join('\n')}
   
   Key Skills: ${item.candidate.skills ? item.candidate.skills.slice(0, 5).join(', ') : 'Not specified'}
   Contact: ${item.candidate.email}
`).join('\n')}

TEAM ANALYSIS:
==============
Total Team Score: ${report.analysis.totalScore}/500
Average Score: ${Math.round(report.analysis.averageScore)}/100
Diversity Score: ${report.analysis.diversityScore.overallDiversityScore}/100

Gender Diversity: ${report.analysis.diversityScore.genderDiversity} different genders
Geographic Diversity: ${report.analysis.diversityScore.geographicDiversity} different locations
Educational Diversity: ${report.analysis.diversityScore.educationalDiversity} different institutions

TOP TEAM SKILLS:
${report.analysis.composition.skillsCoverage.slice(0, 10).map(skill => 
  `• ${skill.skill} (${skill.count} team members)`
).join('\n')}

RECOMMENDATIONS:
${report.analysis.recommendations.map(rec => `• ${rec.message}`).join('\n')}

Generated on: ${new Date().toLocaleDateString()}
    `;

    // Create and download file
    const blob = new Blob([reportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'startup-hiring-team-report.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="team-builder">
      <div className="team-builder-header">
        <h1>Team Builder</h1>
        <p>Build your dream team of 5 people from the candidate pool</p>
      </div>

      {selectedTeam.length === 0 ? (
        <div className="empty-team">
          <div className="empty-team-content">
            <h2>No team members selected yet</h2>
            <p>Go back to the candidate dashboard to start building your team.</p>
            <Link to="/" className="btn btn-primary">
              Browse Candidates
            </Link>
          </div>
        </div>
      ) : (
        <div className="team-content">
          {/* Selected Team Members */}
          <div className="selected-team-section">
            <div className="section-header">
              <h2>Selected Team Members ({selectedTeam.length}/5)</h2>
              {selectedTeam.length === 5 && (
                <button onClick={exportTeamReport} className="btn btn-success">
                  📄 Export Final Report
                </button>
              )}
            </div>

            <div className="team-members-grid">
              {selectedTeam.map(candidate => (
                <div key={candidate.id} className="team-member-card">
                  <div className="member-header">
                    <div className="member-info">
                      <h3>{candidate.name}</h3>
                      <p>{candidate.location}</p>
                    </div>
                    <div className="member-score">
                      <span className="score">{candidate.score.totalScore}</span>
                      <span className="grade">{candidate.score.grade}</span>
                    </div>
                  </div>

                  <div className="member-details">
                    <div className="detail-row">
                      <span>Experience:</span>
                      <span>{candidate.workExperience ? candidate.workExperience.length : 0} positions</span>
                    </div>
                    <div className="detail-row">
                      <span>Education:</span>
                      <span>
                        {candidate.education && candidate.education.length > 0 
                          ? candidate.education[0].degree 
                          : 'Not specified'}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span>Availability:</span>
                      <span>{candidate.availability || 'Not specified'}</span>
                    </div>
                  </div>

                  {candidate.skills && candidate.skills.length > 0 && (
                    <div className="member-skills">
                      <h4>Key Skills</h4>
                      <div className="skills-tags">
                        {candidate.skills.slice(0, 4).map((skill, index) => (
                          <span key={index} className="skill-tag">{skill}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="member-actions">
                    <Link to={`/candidate/${candidate.id}`} className="btn btn-secondary">
                      View Details
                    </Link>
                    <button 
                      onClick={() => onRemoveFromTeam(candidate.id)}
                      className="btn btn-danger"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}

              {/* Placeholder cards for remaining slots */}
              {[...Array(5 - selectedTeam.length)].map((_, index) => (
                <div key={`placeholder-${index}`} className="team-slot-placeholder">
                  <div className="placeholder-content">
                    <div className="placeholder-icon">+</div>
                    <p>Add team member</p>
                    <Link to="/" className="btn btn-outline">
                      Browse Candidates
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Team Analysis */}
          {teamAnalysis && (
            <TeamAnalysis 
              analysis={teamAnalysis} 
              team={selectedTeam}
              loading={loading}
            />
          )}

          {/* Recommendations for additional candidates */}
          {selectedTeam.length < 5 && (
            <CandidateRecommendations 
              currentTeam={selectedTeam}
              onAddToTeam={onAddToTeam}
            />
          )}

          {/* Final Team Report */}
          {selectedTeam.length === 5 && teamAnalysis && (
            <div className="final-report-section">
              <h2>🎉 Team Complete! Final Hiring Justification</h2>
              <div className="final-justifications">
                {selectedTeam.map((candidate, index) => {
                  const justification = generateJustification(candidate, selectedTeam, teamAnalysis);
                  return (
                    <div key={candidate.id} className="final-justification-card">
                      <div className="justification-header">
                        <h3>#{index + 1} {candidate.name}</h3>
                        <div className="hire-badge">
                          <span className="score">{candidate.score.totalScore}</span>
                          <span className="label">HIRE</span>
                        </div>
                      </div>
                      <div className="justification-reasons">
                        {justification.map((reason, reasonIndex) => (
                          <div key={reasonIndex} className="reason">
                            <span className="reason-bullet">•</span>
                            <span className="reason-text">{reason}</span>
                          </div>
                        ))}
                      </div>
                      <div className="contact-info">
                        <strong>Contact:</strong> {candidate.email} | {candidate.phone}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TeamBuilder;