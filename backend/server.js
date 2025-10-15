const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Load form submissions data
const loadCandidateData = () => {
  try {
    const dataPath = path.join(__dirname, '..', 'form-submissions-1.json');
    const rawData = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(rawData);
  } catch (error) {
    console.error('Error loading candidate data:', error);
    return [];
  }
};

// University ranking (simplified scoring system)
const universityRanking = {
  'MIT': 100, 'Stanford': 95, 'Harvard': 95, 'UC Berkeley': 90, 'Caltech': 90,
  'Carnegie Mellon': 88, 'University of Washington': 85, 'Georgia Tech': 85,
  'University of Illinois': 82, 'University of Michigan': 80, 'UT Austin': 78,
  'UCLA': 78, 'UCSD': 75, 'NYU': 72, 'University of Southern California': 70
};

// Enhanced candidate scoring algorithm
const calculateCandidateScore = (candidate) => {
  let score = 0;
  const factors = {};

  // Education Score (0-25 points)
  let educationScore = 0;
  if (candidate.education && candidate.education.degrees && candidate.education.degrees.length > 0) {
    const highestEducation = candidate.education.degrees.reduce((prev, current) => {
      const prevLevel = getDegreeLevel(prev.degree);
      const currentLevel = getDegreeLevel(current.degree);
      return currentLevel > prevLevel ? current : prev;
    });
    
    const degreePoints = getDegreeLevel(highestEducation.degree) * 5;
    const universityPoints = universityRanking[highestEducation.originalSchool] || 50;
    const isTop50Bonus = highestEducation.isTop50 ? 10 : 0;
    educationScore = Math.min(25, (degreePoints + universityPoints / 4 + isTop50Bonus));
  }
  factors.education = educationScore;

  // Experience Score (0-30 points)
  let experienceScore = 0;
  if (candidate.work_experiences && candidate.work_experiences.length > 0) {
    // Award points for number of experiences (diversity)
    const experienceCount = candidate.work_experiences.length;
    const experiencePoints = Math.min(15, experienceCount * 2);
    
    // Leadership and seniority bonus
    const hasLeadership = candidate.work_experiences.some(exp => 
      exp.roleName.toLowerCase().includes('lead') || 
      exp.roleName.toLowerCase().includes('senior') ||
      exp.roleName.toLowerCase().includes('manager') ||
      exp.roleName.toLowerCase().includes('director') ||
      exp.roleName.toLowerCase().includes('architect') ||
      exp.roleName.toLowerCase().includes('principal')
    );
    
    const leadershipBonus = hasLeadership ? 10 : 0;
    
    // Full stack bonus
    const hasFullStack = candidate.work_experiences.some(exp => 
      exp.roleName.toLowerCase().includes('full stack') ||
      exp.roleName.toLowerCase().includes('fullstack')
    );
    
    const fullStackBonus = hasFullStack ? 5 : 0;
    
    experienceScore = Math.min(30, experiencePoints + leadershipBonus + fullStackBonus);
  }
  factors.experience = experienceScore;

  // Skills Score (0-20 points)
  let skillsScore = 0;
  if (candidate.skills && candidate.skills.length > 0) {
    const techSkills = candidate.skills.filter(skill => 
      isTechSkill(skill.toLowerCase())
    ).length;
    
    const relevantSkills = candidate.skills.filter(skill =>
      isHighDemandSkill(skill.toLowerCase())
    ).length;
    
    skillsScore = Math.min(20, techSkills * 2 + relevantSkills * 3);
  }
  factors.skills = skillsScore;

  // Availability Score (0-10 points)
  let availabilityScore = 0;
  if (candidate.work_availability && candidate.work_availability.length > 0) {
    // Full-time and part-time availability gets higher score
    if (candidate.work_availability.includes('full-time') && candidate.work_availability.includes('part-time')) {
      availabilityScore = 10; // Most flexible
    } else if (candidate.work_availability.includes('full-time')) {
      availabilityScore = 8; // Standard full-time
    } else if (candidate.work_availability.includes('part-time')) {
      availabilityScore = 6; // Part-time only
    } else {
      availabilityScore = 3; // Other arrangements
    }
  }
  factors.availability = availabilityScore;

  // Salary Expectation Score (0-15 points) - reasonable expectations get higher scores
  let salaryScore = 0;
  if (candidate.annual_salary_expectation && candidate.annual_salary_expectation['full-time']) {
    const salaryStr = candidate.annual_salary_expectation['full-time'];
    const salary = parseInt(salaryStr.replace(/[^0-9]/g, ''));
    if (salary >= 60000 && salary <= 150000) {
      salaryScore = 15; // Reasonable range
    } else if (salary > 150000 && salary <= 200000) {
      salaryScore = 10; // High but acceptable
    } else if (salary < 60000) {
      salaryScore = 8; // May indicate junior level
    } else {
      salaryScore = 5; // Very high expectations
    }
  }
  factors.salary = salaryScore;

  score = educationScore + experienceScore + skillsScore + availabilityScore + salaryScore;
  
  return {
    totalScore: Math.round(score),
    maxScore: 100,
    factors,
    grade: getScoreGrade(score)
  };
};

// Helper functions
const getDegreeLevel = (degree) => {
  if (!degree) return 0;
  const d = degree.toLowerCase();
  if (d.includes('phd') || d.includes('doctorate')) return 4;
  if (d.includes('master') || d.includes('mba') || d.includes('ms') || d.includes('ma')) return 3;
  if (d.includes('bachelor') || d.includes('bs') || d.includes('ba')) return 2;
  if (d.includes('associate')) return 1;
  return 1; // Default for other degrees
};

const calculateYearsExperience = (startDate, endDate) => {
  // This function is kept for compatibility but not used with current data structure
  const start = new Date(startDate);
  const end = endDate === 'Present' ? new Date() : new Date(endDate);
  return Math.max(0, (end - start) / (1000 * 60 * 60 * 24 * 365));
};

const isTechSkill = (skill) => {
  const techSkills = [
    'javascript', 'python', 'java', 'react', 'node', 'sql', 'aws', 'docker',
    'kubernetes', 'git', 'html', 'css', 'typescript', 'angular', 'vue',
    'mongodb', 'postgresql', 'redis', 'graphql', 'rest', 'api', 'microservices',
    'machine learning', 'ai', 'data science', 'tensorflow', 'pytorch'
  ];
  return techSkills.some(techSkill => skill.includes(techSkill));
};

const isHighDemandSkill = (skill) => {
  const highDemandSkills = [
    'react', 'node.js', 'python', 'aws', 'kubernetes', 'docker', 'typescript',
    'machine learning', 'data science', 'devops', 'cloud', 'microservices',
    'graphql', 'mongodb', 'postgresql', 'redis', 'tensorflow', 'pytorch'
  ];
  return highDemandSkills.some(demandSkill => skill.includes(demandSkill));
};

const getScoreGrade = (score) => {
  if (score >= 85) return 'A+';
  if (score >= 75) return 'A';
  if (score >= 65) return 'B+';
  if (score >= 55) return 'B';
  if (score >= 45) return 'C+';
  if (score >= 35) return 'C';
  return 'D';
};

// Diversity scoring
const calculateDiversityFactors = (candidate) => {
  const factors = {};
  
  // Gender diversity (inferred from name - simplified approach)
  factors.gender = inferGender(candidate.name);
  
  // Geographic diversity
  factors.location = candidate.location || 'Unknown';
  
  // Educational diversity
  factors.educationBackground = candidate.education && candidate.education.degrees && candidate.education.degrees.length > 0 
    ? candidate.education.degrees[0].originalSchool 
    : 'Unknown';
    
  // Experience diversity (different industries/companies)
  factors.industryExperience = candidate.work_experiences 
    ? [...new Set(candidate.work_experiences.map(exp => exp.company))].length
    : 0;

  return factors;
};

const inferGender = (name) => {
  // This is a very simplified approach - in a real application, 
  // you'd want to use a proper name-to-gender API or ask candidates directly
  const maleNames = ['james', 'john', 'robert', 'michael', 'william', 'david', 'richard', 'joseph', 'thomas', 'christopher'];
  const femaleNames = ['mary', 'patricia', 'jennifer', 'linda', 'elizabeth', 'barbara', 'susan', 'jessica', 'sarah', 'karen'];
  
  const firstName = name.split(' ')[0].toLowerCase();
  if (maleNames.includes(firstName)) return 'M';
  if (femaleNames.includes(firstName)) return 'F';
  return 'Unknown';
};

// API Routes
app.get('/api/candidates', (req, res) => {
  try {
    const candidates = loadCandidateData();
    
    // Add scoring and diversity factors to each candidate
    const enrichedCandidates = candidates.map((candidate, index) => {
      const scoreData = calculateCandidateScore(candidate);
      return {
        ...candidate,
        id: index + 1,
        score: scoreData,
        totalScore: scoreData.totalScore, // Add direct access to totalScore
        diversity: calculateDiversityFactors(candidate)
      };
    });

    // Apply filters if provided
    let filteredCandidates = enrichedCandidates;
    
    if (req.query.minScore) {
      filteredCandidates = filteredCandidates.filter(c => c.score.totalScore >= parseInt(req.query.minScore));
    }
    
    if (req.query.skills) {
      const requiredSkills = req.query.skills.split(',').map(s => s.trim().toLowerCase());
      filteredCandidates = filteredCandidates.filter(candidate => 
        requiredSkills.some(skill => 
          candidate.skills && candidate.skills.some(candidateSkill => 
            candidateSkill.toLowerCase().includes(skill)
          )
        )
      );
    }
    
    if (req.query.location) {
      filteredCandidates = filteredCandidates.filter(candidate => 
        candidate.location && candidate.location.toLowerCase().includes(req.query.location.toLowerCase())
      );
    }

    // Sort by score (descending)
    filteredCandidates.sort((a, b) => b.score.totalScore - a.score.totalScore);

    res.json({
      candidates: filteredCandidates,
      total: filteredCandidates.length,
      filters: req.query
    });
  } catch (error) {
    console.error('Error fetching candidates:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/candidate/:id', (req, res) => {
  try {
    const candidates = loadCandidateData();
    const candidateIndex = parseInt(req.params.id) - 1;
    
    if (candidateIndex < 0 || candidateIndex >= candidates.length) {
      return res.status(404).json({ error: 'Candidate not found' });
    }

    const candidate = candidates[candidateIndex];
    const enrichedCandidate = {
      ...candidate,
      id: candidateIndex + 1,
      score: calculateCandidateScore(candidate),
      diversity: calculateDiversityFactors(candidate)
    };

    res.json(enrichedCandidate);
  } catch (error) {
    console.error('Error fetching candidate:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/analytics', (req, res) => {
  try {
    const candidates = loadCandidateData();
    const enrichedCandidates = candidates.map((candidate, index) => ({
      ...candidate,
      id: index + 1,
      score: calculateCandidateScore(candidate),
      diversity: calculateDiversityFactors(candidate)
    }));

    // Calculate analytics
    const analytics = {
      totalCandidates: enrichedCandidates.length,
      averageScore: enrichedCandidates.reduce((sum, c) => sum + c.score.totalScore, 0) / enrichedCandidates.length,
      scoreDistribution: {
        'A+ (85-100)': enrichedCandidates.filter(c => c.score.totalScore >= 85).length,
        'A (75-84)': enrichedCandidates.filter(c => c.score.totalScore >= 75 && c.score.totalScore < 85).length,
        'B+ (65-74)': enrichedCandidates.filter(c => c.score.totalScore >= 65 && c.score.totalScore < 75).length,
        'B (55-64)': enrichedCandidates.filter(c => c.score.totalScore >= 55 && c.score.totalScore < 65).length,
        'C+ (45-54)': enrichedCandidates.filter(c => c.score.totalScore >= 45 && c.score.totalScore < 55).length,
        'C (35-44)': enrichedCandidates.filter(c => c.score.totalScore >= 35 && c.score.totalScore < 45).length,
        'D (<35)': enrichedCandidates.filter(c => c.score.totalScore < 35).length
      },
      locationDistribution: enrichedCandidates.reduce((acc, candidate) => {
        const location = candidate.location || 'Unknown';
        acc[location] = (acc[location] || 0) + 1;
        return acc;
      }, {}),
      skillsDistribution: enrichedCandidates.reduce((acc, candidate) => {
        if (candidate.skills) {
          candidate.skills.forEach(skill => {
            const normalizedSkill = skill.toLowerCase();
            acc[normalizedSkill] = (acc[normalizedSkill] || 0) + 1;
          });
        }
        return acc;
      }, {}),
      genderDistribution: enrichedCandidates.reduce((acc, candidate) => {
        const gender = candidate.diversity.gender;
        acc[gender] = (acc[gender] || 0) + 1;
        return acc;
      }, {}),
      topCandidates: enrichedCandidates
        .sort((a, b) => b.score.totalScore - a.score.totalScore)
        .slice(0, 20)
        .map(c => ({
          id: c.id,
          name: c.name,
          score: c.score.totalScore,
          grade: c.score.grade,
          location: c.location,
          skills: c.skills ? c.skills.slice(0, 5) : []
        }))
    };

    res.json(analytics);
  } catch (error) {
    console.error('Error calculating analytics:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Team selection endpoint
app.post('/api/select-team', (req, res) => {
  try {
    const { candidateIds, criteria } = req.body;
    const candidates = loadCandidateData();
    
    const selectedCandidates = candidateIds.map(id => {
      const candidateIndex = parseInt(id) - 1;
      if (candidateIndex >= 0 && candidateIndex < candidates.length) {
        const candidate = candidates[candidateIndex];
        return {
          ...candidate,
          id: parseInt(id),
          score: calculateCandidateScore(candidate),
          diversity: calculateDiversityFactors(candidate)
        };
      }
      return null;
    }).filter(Boolean);

    // Calculate team diversity and composition
    const teamAnalysis = {
      totalScore: selectedCandidates.reduce((sum, c) => sum + c.score.totalScore, 0),
      averageScore: selectedCandidates.reduce((sum, c) => sum + c.score.totalScore, 0) / selectedCandidates.length,
      diversityScore: calculateTeamDiversityScore(selectedCandidates),
      composition: analyzeTeamComposition(selectedCandidates),
      recommendations: generateTeamRecommendations(selectedCandidates)
    };

    res.json({
      team: selectedCandidates,
      analysis: teamAnalysis
    });
  } catch (error) {
    console.error('Error selecting team:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

const calculateTeamDiversityScore = (team) => {
  const genders = [...new Set(team.map(c => c.diversity.gender))];
  const locations = [...new Set(team.map(c => c.diversity.location))];
  const universities = [...new Set(team.flatMap(c => 
    c.education ? c.education.map(edu => edu.institution) : []
  ))];
  
  return {
    genderDiversity: genders.length,
    geographicDiversity: locations.length,
    educationalDiversity: universities.length,
    overallDiversityScore: Math.round((genders.length * 20 + locations.length * 15 + universities.length * 10) / 3)
  };
};

const analyzeTeamComposition = (team) => {
  return {
    seniority: team.map(candidate => {
      const hasLeadership = candidate.work_experiences && candidate.work_experiences.some(exp => 
        exp.roleName.toLowerCase().includes('lead') || 
        exp.roleName.toLowerCase().includes('senior') ||
        exp.roleName.toLowerCase().includes('manager') ||
        exp.roleName.toLowerCase().includes('director') ||
        exp.roleName.toLowerCase().includes('architect') ||
        exp.roleName.toLowerCase().includes('principal')
      );
      return hasLeadership ? 'Senior' : 'Junior/Mid';
    }),
    skillsCoverage: analyzeSkillsCoverage(team),
    experienceRange: team.map(c => {
      const experienceCount = c.work_experiences ? c.work_experiences.length : 0;
      return experienceCount; // Use number of roles as a proxy for experience
    })
  };
};

const analyzeSkillsCoverage = (team) => {
  const allSkills = team.flatMap(c => c.skills || []);
  const skillCounts = allSkills.reduce((acc, skill) => {
    acc[skill.toLowerCase()] = (acc[skill.toLowerCase()] || 0) + 1;
    return acc;
  }, {});
  
  return Object.entries(skillCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 15)
    .map(([skill, count]) => ({ skill, count }));
};

const generateTeamRecommendations = (team) => {
  const recommendations = [];
  
  // Check diversity
  const genders = [...new Set(team.map(c => c.diversity.gender))];
  if (genders.length < 2) {
    recommendations.push({
      type: 'diversity',
      message: 'Consider adding more gender diversity to the team'
    });
  }
  
  // Check skill coverage
  const hasFullStackCoverage = team.some(c => 
    c.skills && c.skills.some(skill => 
      skill.toLowerCase().includes('frontend') || skill.toLowerCase().includes('react')
    )
  ) && team.some(c => 
    c.skills && c.skills.some(skill => 
      skill.toLowerCase().includes('backend') || skill.toLowerCase().includes('node')
    )
  );
  
  if (!hasFullStackCoverage) {
    recommendations.push({
      type: 'skills',
      message: 'Ensure you have both frontend and backend expertise covered'
    });
  }
  
  // Check experience levels
  const avgScore = team.reduce((sum, c) => sum + c.score.totalScore, 0) / team.length;
  if (avgScore < 60) {
    recommendations.push({
      type: 'experience', 
      message: 'Consider including more senior candidates to balance the team'
    });
  }
  
  return recommendations;
};

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API endpoints available at http://localhost:${PORT}/api/`);
});