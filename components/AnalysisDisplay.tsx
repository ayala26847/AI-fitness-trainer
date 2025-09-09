
import React from 'react';
import { ExerciseAnalysis } from '../types';
import CheckIcon from './icons/CheckIcon';
import WarningIcon from './icons/WarningIcon';
import LightbulbIcon from './icons/LightbulbIcon';

interface AnalysisDisplayProps {
  analysis: ExerciseAnalysis;
  videoUrl: string;
}

const InfoCard: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; color: string }> = ({ title, icon, children, color }) => (
    <div className={`bg-gray-800/50 backdrop-blur-sm rounded-xl p-6 border border-gray-700 shadow-lg`}>
        <div className={`flex items-center mb-4`}>
            <div className={`p-2 rounded-full bg-${color}-500/20 mr-4`}>
                {icon}
            </div>
            <h3 className="text-xl font-bold text-white">{title}</h3>
        </div>
        <div className="text-gray-300 space-y-2">{children}</div>
    </div>
);

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis, videoUrl }) => {
  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8 space-y-8" dir="rtl">
        <div className="text-center">
            <h2 className="text-4xl font-extrabold text-white">ניתוח הביצוע שלך: <span className="text-teal-400">{analysis.exerciseName}</span></h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
                <video controls src={videoUrl} className="w-full rounded-lg shadow-2xl border-2 border-gray-700"></video>
            </div>
            <div className="lg:col-span-2 space-y-6">
                <InfoCard title="ניתוח טכניקה" icon={<CheckIcon className="w-6 h-6 text-green-400"/>} color="green">
                    <p>{analysis.performanceAnalysis}</p>
                </InfoCard>

                <InfoCard title="נקודות לשימת לב" icon={<WarningIcon className="w-6 h-6 text-yellow-400"/>} color="yellow">
                    <ul className="list-inside list-disc space-y-2">
                        {analysis.commonMistakes.map((mistake, index) => (
                            <li key={index}>{mistake}</li>
                        ))}
                    </ul>
                </InfoCard>

                <InfoCard title="טיפים לשיפור" icon={<LightbulbIcon className="w-6 h-6 text-blue-400"/>} color="blue">
                    <ul className="list-inside list-decimal space-y-2 font-semibold">
                        {analysis.improvementTips.map((tip, index) => (
                            <li key={index}>{tip}</li>
                        ))}
                    </ul>
                </InfoCard>
            </div>
        </div>
        
        <div className="text-center bg-gradient-to-r from-teal-500/30 to-blue-500/30 p-6 rounded-lg border border-gray-700">
            <p className="text-2xl font-semibold text-white italic">"{analysis.encouragement}"</p>
        </div>
    </div>
  );
};

export default AnalysisDisplay;
