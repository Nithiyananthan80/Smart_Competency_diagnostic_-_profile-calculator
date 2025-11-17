import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Download, Share2, ArrowRight } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import SkillChart from '../components/SkillChart';

const ResultsPage: React.FC = () => {
  const navigate = useNavigate();
  const { resume, results } = useAppContext();
  const [showAll, setShowAll] = useState<boolean>(false);
  
  if (!resume || !results) {
    navigate('/upload');
    return null;
  }
  
  const handleDownloadPDF = () => {
    // In a real application, this would generate and download a PDF
    alert('PDF download functionality would be implemented here');
  };
  
  const handleShareResults = () => {
    // In a real application, this would open a sharing dialog
    alert('Share functionality would be implemented here');
  };
  
  // Group skills by level for better organization
  const highSkills = results.skillScores.filter(skill => skill.level === 'high');
  const mediumSkills = results.skillScores.filter(skill => skill.level === 'medium');
  const lowSkills = results.skillScores.filter(skill => skill.level === 'low');
  
  // Determine if we should show recommendations
  const showJobRecommendations = highSkills.length > 0;
  
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
            <h1 className="text-xl font-bold text-white">Assessment Results</h1>
            <div className="mt-2 sm:mt-0 flex space-x-2">
              <button
                onClick={handleDownloadPDF}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-blue-800 hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-800"
              >
                <Download className="h-4 w-4 mr-1.5" />
                Download PDF
              </button>
              <button
                onClick={handleShareResults}
                className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-blue-100 bg-blue-700 hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-800"
              >
                <Share2 className="h-4 w-4 mr-1.5" />
                Share
              </button>
            </div>
          </div>
        </div>
        
        {/* Summary */}
        <div className="px-6 py-6 border-b border-gray-200">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-lg font-medium text-gray-900">
                {resume.name}
              </h2>
              <p className="text-sm text-gray-500">{resume.profession} • Completed {results.completedAt.toLocaleDateString()}</p>
            </div>
            <div className="mt-4 md:mt-0 flex items-center">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-500">Overall Score</p>
                <p className="text-2xl font-bold text-gray-900">{results.overallScore}%</p>
              </div>
              <div className="ml-4 h-16 w-16 rounded-full bg-blue-100 flex items-center justify-center">
                <div 
                  className={`h-14 w-14 rounded-full flex items-center justify-center font-bold text-lg
                    ${results.overallScore >= 80 
                      ? 'bg-green-500 text-white' 
                      : results.overallScore >= 60 
                      ? 'bg-yellow-500 text-white'
                      : 'bg-red-500 text-white'}`}
                >
                  {results.overallScore}%
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Skill breakdown */}
        <div className="px-6 py-6">
          <h3 className="text-lg font-medium text-gray-900 mb-6">Skills Breakdown</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="col-span-2">
              <SkillChart skills={results.skillScores} />
            </div>
            
            {highSkills.length > 0 && (
              <div className="border border-green-200 rounded-lg p-4 bg-green-50">
                <h4 className="font-medium text-green-800 mb-3">Strong Skills (80%+)</h4>
                <ul className="space-y-3">
                  {highSkills.map((skill) => (
                    <li key={skill.skill} className="flex items-center justify-between">
                      <span className="text-gray-700">{skill.skill}</span>
                      <div className="ml-2 flex items-center">
                        <div className="w-[100px] bg-gray-200 rounded-full h-2.5">
                          <div 
                            className="bg-green-500 h-2.5 rounded-full" 
                            style={{width: `${skill.score}%`}}
                          ></div>
                        </div>
                        <span className="ml-2 text-sm font-medium text-gray-700">{skill.score}%</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {mediumSkills.length > 0 && (
              <div className="border border-yellow-200 rounded-lg p-4 bg-yellow-50">
                <h4 className="font-medium text-yellow-800 mb-3">Developing Skills (60-79%)</h4>
                <ul className="space-y-3">
                  {mediumSkills.map((skill) => (
                    <li key={skill.skill} className="flex items-center justify-between">
                      <span className="text-gray-700">{skill.skill}</span>
                      <div className="ml-2 flex items-center">
                        <div className="w-[100px] bg-gray-200 rounded-full h-2.5">
                          <div 
                            className="bg-yellow-500 h-2.5 rounded-full" 
                            style={{width: `${skill.score}%`}}
                          ></div>
                        </div>
                        <span className="ml-2 text-sm font-medium text-gray-700">{skill.score}%</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            
            {lowSkills.length > 0 && (
              <div className="border border-red-200 rounded-lg p-4 bg-red-50">
                <h4 className="font-medium text-red-800 mb-3">Skills to Improve (Below 60%)</h4>
                <ul className="space-y-3">
                  {lowSkills.map((skill) => (
                    <li key={skill.skill} className="flex items-center justify-between">
                      <span className="text-gray-700">{skill.skill}</span>
                      <div className="ml-2 flex items-center">
                        <div className="w-[100px] bg-gray-200 rounded-full h-2.5">
                          <div 
                            className="bg-red-500 h-2.5 rounded-full" 
                            style={{width: `${skill.score}%`}}
                          ></div>
                        </div>
                        <span className="ml-2 text-sm font-medium text-gray-700">{skill.score}%</span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        
        {/* Detailed analysis */}
        <div className="px-6 py-6 border-t border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Detailed Analysis</h3>
          
          <div className="space-y-6">
            {results.skillScores.slice(0, showAll ? results.skillScores.length : 3).map((skill) => (
              <div key={skill.skill} className="border rounded-lg p-4">
                <h4 className="font-medium text-gray-900 mb-2">{skill.skill} ({skill.score}%)</h4>
                
                {skill.strengths.length > 0 && (
                  <div className="mb-3">
                    <h5 className="text-sm font-medium text-green-700">Strengths:</h5>
                    <ul className="list-disc pl-5 mt-1 text-sm text-gray-600">
                      {skill.strengths.map((strength, idx) => (
                        <li key={idx}>{strength}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {skill.weaknesses.length > 0 && (
                  <div>
                    <h5 className="text-sm font-medium text-red-700">Areas for Improvement:</h5>
                    <ul className="list-disc pl-5 mt-1 text-sm text-gray-600">
                      {skill.weaknesses.map((weakness, idx) => (
                        <li key={idx}>{weakness}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
            
            {results.skillScores.length > 3 && (
              <button
                onClick={() => setShowAll(!showAll)}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                {showAll ? 'Show Less' : `Show ${results.skillScores.length - 3} More Skills`}
              </button>
            )}
          </div>
        </div>
        
        {/* Next steps */}
        <div className="px-6 py-6 bg-gray-50 border-t border-gray-200">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Next Steps</h3>
          
          <p className="text-gray-600 mb-4">
            Based on your assessment results, we've prepared personalized recommendations to help you advance your career.
          </p>
          
          <button
            onClick={() => navigate('/recommendations')}
            className="w-full sm:w-auto flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            View Your {showJobRecommendations ? 'Job Recommendations' : 'Skill Development Plan'}
            <ArrowRight className="ml-2 h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ResultsPage;