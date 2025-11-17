import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, ArrowRight, ArrowLeft, AlertCircle, Loader2 } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import { AssessmentQuestion } from '../types';
import { generateAssessment } from '../utils/assessmentGenerator';

const AssessmentPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    resume,
    assessment,
    setAssessment,
    currentQuestion,
    setCurrentQuestion,
    userAnswers,
    setUserAnswers,
    setResults
  } = useAppContext();
  
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  // Format time to MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };
  
  // Generate assessment based on resume
  useEffect(() => {
    const initAssessment = async () => {
      try {
        if (!resume) {
          navigate('/upload');
          return;
        }
        
        setLoading(true);
        
        // Only generate assessment if not already generated
        if (!assessment) {
          const generatedAssessment = await generateAssessment(resume);
          setAssessment(generatedAssessment);
          setTimeLeft(generatedAssessment.timeLimit * 60); // Convert minutes to seconds
        } else {
          setTimeLeft(assessment.timeLimit * 60);
        }
        
        setLoading(false);
      } catch (error) {
        setError('Failed to generate assessment. Please try again.');
        setLoading(false);
      }
    };
    
    initAssessment();
  }, [resume, assessment, setAssessment, navigate]);
  
  // Timer countdown
  useEffect(() => {
    if (loading || !assessment || timeLeft <= 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        if (prevTime <= 1) {
          clearInterval(timer);
          // Auto submit when time expires
          handleSubmitAssessment();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);
    
    return () => clearInterval(timer);
  }, [loading, assessment, timeLeft]);
  
  const handleOptionSelect = (option: string) => {
    setUserAnswers({
      ...userAnswers,
      [currentQuestion]: option
    });
  };
  
  const handlePrevQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };
  
  const handleNextQuestion = () => {
    if (assessment && currentQuestion < assessment.questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };
  
  const handleSubmitAssessment = async () => {
    if (!assessment) return;
    
    setSubmitting(true);
    
    try {
      // Calculate results
      const skillScores: Record<string, { correct: number; total: number }> = {};
      
      assessment.questions.forEach((question, index) => {
        const skill = question.skill;
        const userAnswer = userAnswers[index] || '';
        const isCorrect = userAnswer === question.correctAnswer;
        
        if (!skillScores[skill]) {
          skillScores[skill] = { correct: 0, total: 0 };
        }
        
        skillScores[skill].total += 1;
        if (isCorrect) {
          skillScores[skill].correct += 1;
        }
      });
      
      // Calculate percentages
      const skillPercentages = Object.entries(skillScores).map(([skill, { correct, total }]) => {
        const score = Math.round((correct / total) * 100);
        return {
          skill,
          score,
          level: score >= 80 ? 'high' : score >= 60 ? 'medium' : 'low',
          strengths: [],
          weaknesses: []
        };
      });
      
      // Calculate overall score
      const totalCorrect = Object.values(skillScores).reduce((sum, { correct }) => sum + correct, 0);
      const totalQuestions = Object.values(skillScores).reduce((sum, { total }) => sum + total, 0);
      const overallScore = Math.round((totalCorrect / totalQuestions) * 100);
      
      // Generate dummy strengths/weaknesses based on score
      skillPercentages.forEach(skillScore => {
        if (skillScore.score >= 80) {
          skillScore.strengths.push(`Strong understanding of ${skillScore.skill} fundamentals`);
          skillScore.strengths.push(`Excellent problem-solving in ${skillScore.skill}`);
        } else if (skillScore.score >= 60) {
          skillScore.strengths.push(`Good grasp of ${skillScore.skill} basics`);
          skillScore.weaknesses.push(`Need to improve advanced ${skillScore.skill} concepts`);
        } else {
          skillScore.weaknesses.push(`Further study needed in ${skillScore.skill} fundamentals`);
          skillScore.weaknesses.push(`Consider structured learning for ${skillScore.skill}`);
        }
      });
      
      // Save results
      setResults({
        id: `result-${Date.now()}`,
        assessmentId: assessment.id,
        candidateName: resume!.name,
        overallScore,
        skillScores: skillPercentages,
        completedAt: new Date()
      });
      
      // Navigate to results page
      navigate('/results');
    } catch (error) {
      setError('Failed to process assessment results. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };
  
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center min-h-[70vh]">
        <Loader2 className="h-12 w-12 text-blue-500 animate-spin mb-4" />
        <h2 className="text-xl font-semibold text-gray-900">Generating your personalized assessment...</h2>
        <p className="mt-2 text-gray-500">Based on your resume and chosen profession</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="bg-red-50 p-4 rounded-md">
          <div className="flex">
            <div className="flex-shrink-0">
              <AlertCircle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">{error}</h3>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={() => navigate('/upload')}
                  className="bg-red-50 px-2 py-1.5 rounded-md text-sm font-medium text-red-800 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  Go back to resume upload
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  if (!assessment) {
    return null;
  }
  
  const currentQ: AssessmentQuestion = assessment.questions[currentQuestion];
  const progress = Math.round(((currentQuestion + 1) / assessment.questions.length) * 100);
  const isAnswered = userAnswers[currentQuestion] !== undefined;
  const isLastQuestion = currentQuestion === assessment.questions.length - 1;
  const allQuestionsAnswered = assessment.questions.every((_, index) => userAnswers[index] !== undefined);
  
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-blue-600 px-6 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-bold text-white">{assessment.title}</h1>
            <div className="flex items-center bg-white bg-opacity-20 rounded-md px-3 py-1">
              <Clock className="h-4 w-4 text-white mr-2" />
              <span className="text-white font-medium">{formatTime(timeLeft)}</span>
            </div>
          </div>
          <p className="text-blue-100 mt-1">{assessment.description}</p>
        </div>
        
        {/* Progress bar */}
        <div className="bg-gray-100 h-2">
          <div
            className="bg-blue-500 h-2 transition-all duration-300 ease-in-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        
        {/* Question */}
        <div className="px-6 py-8">
          <div className="flex justify-between items-center mb-6">
            <span className="text-sm font-medium text-gray-500">
              Question {currentQuestion + 1} of {assessment.questions.length}
            </span>
            <span className="text-sm font-medium text-gray-500">
              Skill: {currentQ.skill}
            </span>
          </div>
          
          <h2 className="text-xl font-semibold text-gray-900 mb-6">
            {currentQ.question}
          </h2>
          
          {/* Options */}
          <div className="space-y-4">
            {currentQ.options.map((option, index) => (
              <div key={index}>
                <label
                  className={`block relative rounded-lg border p-4 cursor-pointer focus:outline-none transition-all ${
                    userAnswers[currentQuestion] === option
                      ? 'bg-blue-50 border-blue-500 ring-2 ring-blue-500'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion}`}
                    value={option}
                    checked={userAnswers[currentQuestion] === option}
                    onChange={() => handleOptionSelect(option)}
                    className="sr-only"
                  />
                  <div className="flex items-center">
                    <span className="flex-1">{option}</span>
                    <span
                      className={`h-6 w-6 flex items-center justify-center rounded-full border ${
                        userAnswers[currentQuestion] === option
                          ? 'border-blue-500 bg-blue-500 text-white'
                          : 'border-gray-300'
                      }`}
                    >
                      {userAnswers[currentQuestion] === option && (
                        <span className="text-xs font-bold">✓</span>
                      )}
                    </span>
                  </div>
                </label>
              </div>
            ))}
          </div>
        </div>
        
        {/* Navigation */}
        <div className="px-6 py-4 bg-gray-50 flex items-center justify-between">
          <button
            type="button"
            onClick={handlePrevQuestion}
            disabled={currentQuestion === 0}
            className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md ${
              currentQuestion === 0
                ? 'text-gray-400 bg-gray-100 cursor-not-allowed'
                : 'text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
            }`}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Previous
          </button>
          
          {isLastQuestion ? (
            <button
              type="button"
              onClick={handleSubmitAssessment}
              disabled={submitting || !isAnswered}
              className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md ${
                submitting || !isAnswered
                  ? 'bg-blue-400 cursor-not-allowed text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="animate-spin h-4 w-4 mr-2" />
                  Processing...
                </>
              ) : (
                'Submit Assessment'
              )}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNextQuestion}
              disabled={!isAnswered}
              className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md ${
                !isAnswered
                  ? 'bg-blue-400 cursor-not-allowed text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
              }`}
            >
              Next
              <ArrowRight className="h-4 w-4 ml-2" />
            </button>
          )}
        </div>
        
        {/* Question navigation */}
        <div className="px-6 py-4 border-t border-gray-200">
          <div className="flex flex-wrap gap-2">
            {assessment.questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestion(index)}
                className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${
                  index === currentQuestion
                    ? 'bg-blue-600 text-white'
                    : userAnswers[index] !== undefined
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>
          {isLastQuestion && allQuestionsAnswered && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={handleSubmitAssessment}
                disabled={submitting}
                className={`w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md ${
                  submitting
                    ? 'bg-blue-400 cursor-not-allowed text-white'
                    : 'bg-blue-600 hover:bg-blue-700 text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
                }`}
              >
                {submitting ? (
                  <>
                    <Loader2 className="animate-spin h-4 w-4 mr-2" />
                    Processing...
                  </>
                ) : (
                  'Submit Assessment'
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssessmentPage;