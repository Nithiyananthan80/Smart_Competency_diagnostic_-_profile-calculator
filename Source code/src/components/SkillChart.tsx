import React from 'react';
import { SkillScore } from '../types';

interface SkillChartProps {
  skills: SkillScore[];
}

const SkillChart: React.FC<SkillChartProps> = ({ skills }) => {
  // Sort skills by score in descending order
  const sortedSkills = [...skills].sort((a, b) => b.score - a.score);
  
  // Color mapping for different skill levels
  const getColor = (level: string): string => {
    switch (level) {
      case 'high':
        return 'rgba(34, 197, 94, 1)'; // green-500
      case 'medium':
        return 'rgba(234, 179, 8, 1)';  // yellow-500
      case 'low':
        return 'rgba(239, 68, 68, 1)';  // red-500
      default:
        return 'rgba(59, 130, 246, 1)'; // blue-500
    }
  };
  
  // Get lighter version of color for background
  const getLighterColor = (level: string): string => {
    switch (level) {
      case 'high':
        return 'rgba(34, 197, 94, 0.2)'; // green-500 with opacity
      case 'medium':
        return 'rgba(234, 179, 8, 0.2)';  // yellow-500 with opacity
      case 'low':
        return 'rgba(239, 68, 68, 0.2)';  // red-500 with opacity
      default:
        return 'rgba(59, 130, 246, 0.2)'; // blue-500 with opacity
    }
  };
  
  return (
    <div className="w-full h-[300px] p-4 rounded-lg border border-gray-200">
      <div className="flex items-end justify-between h-full">
        {sortedSkills.map((skill, index) => {
          const barColor = getColor(skill.level);
          const bgColor = getLighterColor(skill.level);
          
          return (
            <div 
              key={skill.skill} 
              className="flex flex-col items-center justify-end h-full"
              style={{ width: `${100 / skills.length}%` }}
            >
              <div className="relative w-full flex flex-col items-center justify-end h-[85%]">
                <div 
                  className="absolute bottom-0 w-4/5 rounded-t-lg transition-all duration-1000"
                  style={{ 
                    height: `${skill.score}%`, 
                    backgroundColor: barColor,
                    maxHeight: '100%',
                  }}
                />
                <div 
                  className="absolute bottom-0 w-4/5 rounded-t-lg transition-all duration-1000"
                  style={{ 
                    height: '100%', 
                    backgroundColor: bgColor,
                  }}
                />
                <div className="absolute -top-7 text-center w-full">
                  <span 
                    className="inline-block px-2 py-1 text-xs font-bold rounded-full" 
                    style={{ backgroundColor: bgColor, color: barColor }}
                  >
                    {skill.score}%
                  </span>
                </div>
              </div>
              <div className="mt-2 text-xs text-center font-medium text-gray-600 w-full truncate px-1">
                {skill.skill}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SkillChart;