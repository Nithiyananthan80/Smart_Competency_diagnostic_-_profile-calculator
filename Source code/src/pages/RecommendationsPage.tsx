import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, Briefcase, BookOpen, Star, RefreshCw, Loader2 } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { Job, Course, Recommendation } from '../types';
import { generateRecommendations } from '../utils/recommendationGenerator';

const RecommendationsPage: React.FC = () => {
  const navigate = useNavigate();
  const { resume, results, recommendations, setRecommendations } = useAppContext();
  const [activeTab, setActiveTab] = useState<'jobs' | 'courses'>('jobs');
  const [loading, setLoading] = useState<boolean>(true);
  
  useEffect(() => {
    const loadRecommendations = async () => {
      if (!resume || !results) {
        navigate('/upload');
        return;
      }
      
      try {
        setLoading(true);
        
        if (!recommendations) {
          const generatedRecommendations = await generateRecommendations(resume, results);
          setRecommendations(generatedRecommendations);
        }
        
        // Determine initial active tab based on results
        const hasHighScores = results.skillScores.some(skill => skill.level === 'high');
        setActiveTab(hasHighScores ? 'jobs' : 'courses');
        
        setLoading(false);
      } catch (error) {
        console.error('Failed to generate recommendations:', error);
        setLoading(false);
      }
    };
    
    loadRecommendations();
  }, [resume, results, recommendations, setRecommendations, navigate]);
  
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center min-h-[70vh]">
        <Loader2 className="h-12 w-12 text-blue-500 animate-spin mb-4" />
        <h2 className="text-xl font-semibold text-gray-900">Generating your personalized recommendations...</h2>
        <p className="mt-2 text-gray-500">Based on your assessment results</p>
      </div>
    );
  }
  
  if (!resume || !results || !recommendations) {
    return null;
  }
  
  const jobs = recommendations.filter((rec): rec is Job => 'company' in rec);
  const courses = recommendations.filter((rec): rec is Course => 'provider' in rec);
  
  const refreshRecommendations = async () => {
    setLoading(true);
    try {
      const newRecommendations = await generateRecommendations(resume, results, true);
      setRecommendations(newRecommendations);
    } catch (error) {
      console.error('Failed to refresh recommendations:', error);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 px-6 py-4">
          <h1 className="text-xl font-bold text-white">Your Personalized Recommendations</h1>
          <p className="text-blue-100 mt-1">
            Based on your assessment score of {results.overallScore}% in {resume.profession}
          </p>
        </div>
        
        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              className={`py-4 px-6 font-medium text-sm focus:outline-none ${
                activeTab === 'jobs'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('jobs')}
            >
              <div className="flex items-center">
                <Briefcase className="h-5 w-5 mr-2" />
                Job Opportunities
                {jobs.length > 0 && (
                  <span className="ml-2 bg-blue-100 text-blue-600 py-0.5 px-2 rounded-full text-xs">
                    {jobs.length}
                  </span>
                )}
              </div>
            </button>
            <button
              className={`py-4 px-6 font-medium text-sm focus:outline-none ${
                activeTab === 'courses'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              onClick={() => setActiveTab('courses')}
            >
              <div className="flex items-center">
                <BookOpen className="h-5 w-5 mr-2" />
                Skill Development
                {courses.length > 0 && (
                  <span className="ml-2 bg-blue-100 text-blue-600 py-0.5 px-2 rounded-full text-xs">
                    {courses.length}
                  </span>
                )}
              </div>
            </button>
          </div>
        </div>
        
        {/* Content */}
        <div className="px-6 py-6">
          {activeTab === 'jobs' && (
            <>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-medium text-gray-900">
                  Job Opportunities
                </h2>
                <button
                  onClick={refreshRecommendations}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <RefreshCw className="h-4 w-4 mr-1.5" />
                  Refresh
                </button>
              </div>
              
              {jobs.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-lg font-medium text-gray-900">No job recommendations yet</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Based on your assessment, we recommend focusing on skill development first.
                  </p>
                  <div className="mt-6">
                    <button
                      onClick={() => setActiveTab('courses')}
                      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      View Recommended Courses
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {jobs.map((job) => (
                    <div key={job.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="font-medium text-lg text-gray-900">{job.title}</h3>
                          <p className="text-gray-600">{job.company} • {job.location}</p>
                        </div>
                        <div className="flex items-center">
                          <div className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center">
                            <Star className="h-3.5 w-3.5 mr-1 text-blue-600" />
                            {job.matchScore}% Match
                          </div>
                        </div>
                      </div>
                      
                      <p className="mt-2 text-sm text-gray-500 line-clamp-2">{job.description}</p>
                      
                      <div className="mt-3">
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Skills</div>
                        <div className="flex flex-wrap gap-2">
                          {job.requiredSkills.map((skill, index) => (
                            <span key={index} className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-3 border-t border-gray-200">
                        <a
                          href={job.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                        >
                          View Job Details
                          <ExternalLink className="h-4 w-4 ml-1" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          
          {activeTab === 'courses' && (
            <>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-medium text-gray-900">
                  Recommended Courses
                </h2>
                <button
                  onClick={refreshRecommendations}
                  className="inline-flex items-center px-3 py-1.5 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <RefreshCw className="h-4 w-4 mr-1.5" />
                  Refresh
                </button>
              </div>
              
              {courses.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-lg font-medium text-gray-900">No course recommendations yet</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    We couldn't find courses matching your needs. Please try refreshing recommendations.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {courses.map((course) => (
                    <div key={course.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow duration-200">
                      <div className="flex justify-between">
                        <div>
                          <h3 className="font-medium text-lg text-gray-900">{course.title}</h3>
                          <p className="text-gray-600">{course.provider}</p>
                        </div>
                        <div className="flex items-center">
                          <div className="bg-green-100 text-green-800 text-sm font-medium px-2.5 py-0.5 rounded-full flex items-center">
                            <Star className="h-3.5 w-3.5 mr-1 text-green-600" />
                            {course.relevanceScore}% Relevant
                          </div>
                        </div>
                      </div>
                      
                      <p className="mt-2 text-sm text-gray-500 line-clamp-2">{course.description}</p>
                      
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div>
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Duration</div>
                          <p className="text-sm text-gray-900">{course.duration}</p>
                        </div>
                        <div>
                          <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Cost</div>
                          <p className="text-sm text-gray-900">{course.cost || 'Free'}</p>
                        </div>
                      </div>
                      
                      <div className="mt-3">
                        <div className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Skills Covered</div>
                        <div className="flex flex-wrap gap-2">
                          {course.skillsCovered.map((skill, index) => (
                            <span key={index} className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="mt-4 pt-3 border-t border-gray-200">
                        <a
                          href={course.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                        >
                          Go to Course
                          <ExternalLink className="h-4 w-4 ml-1" />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
        
        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="text-sm text-gray-500">
            <p>Recommendations are based on your skills assessment results and current industry trends.</p>
            <p className="mt-2">For more personalized guidance, consider connecting with a career coach.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecommendationsPage;