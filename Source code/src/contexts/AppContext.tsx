import React, { createContext, useContext, useState } from 'react';
import { Resume, Assessment, Results, Recommendation } from '../types';

interface AppContextType {
  resume: Resume | null;
  setResume: React.Dispatch<React.SetStateAction<Resume | null>>;
  assessment: Assessment | null;
  setAssessment: React.Dispatch<React.SetStateAction<Assessment | null>>;
  results: Results | null;
  setResults: React.Dispatch<React.SetStateAction<Results | null>>;
  recommendations: Recommendation[] | null;
  setRecommendations: React.Dispatch<React.SetStateAction<Recommendation[] | null>>;
  currentQuestion: number;
  setCurrentQuestion: React.Dispatch<React.SetStateAction<number>>;
  userAnswers: Record<number, string>;
  setUserAnswers: React.Dispatch<React.SetStateAction<Record<number, string>>>;
  resetApp: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [resume, setResume] = useState<Resume | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [results, setResults] = useState<Results | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[] | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<number>(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});

  const resetApp = () => {
    setResume(null);
    setAssessment(null);
    setResults(null);
    setRecommendations(null);
    setCurrentQuestion(0);
    setUserAnswers({});
  };

  return (
    <AppContext.Provider
      value={{
        resume,
        setResume,
        assessment,
        setAssessment,
        results,
        setResults,
        recommendations,
        setRecommendations,
        currentQuestion,
        setCurrentQuestion,
        userAnswers,
        setUserAnswers,
        resetApp,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};