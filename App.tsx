
import React, { useState, useRef, useCallback } from 'react';
import { ExerciseAnalysis } from './types';
import { analyzeExerciseFrames } from './services/geminiService';
import Loader from './components/Loader';
import AnalysisDisplay from './components/AnalysisDisplay';

const App: React.FC = () => {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string>('');
  const [analysis, setAnalysis] = useState<ExerciseAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) { // 50MB limit
        setError('הקובץ גדול מדי. אנא העלה סרטון קצר מ-50MB.');
        return;
      }
      setVideoFile(file);
      setVideoUrl(URL.createObjectURL(file));
      setAnalysis(null);
      setError('');
      setProgress(0);
    }
  };

  const extractFrames = useCallback(async (): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      if (!videoRef.current || !canvasRef.current || !videoFile) {
        return reject(new Error("Video or canvas element not ready."));
      }

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (!context) return reject(new Error("Could not get canvas context."));

      const frames: string[] = [];
      const frameCount = 8;
      let framesExtracted = 0;

      video.onloadedmetadata = () => {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const duration = video.duration;
        const interval = duration / (frameCount + 1);

        const captureFrame = () => {
          if (framesExtracted >= frameCount || video.currentTime >= duration) {
            video.onseeked = null; // Clean up listener
            resolve(frames);
            return;
          }

          context.drawImage(video, 0, 0, canvas.width, canvas.height);
          frames.push(canvas.toDataURL('image/jpeg', 0.8));
          framesExtracted++;
          setProgress(Math.round((framesExtracted / frameCount) * 100));

          const nextTime = video.currentTime + interval;
          if (nextTime <= duration) {
            video.currentTime = nextTime;
          } else {
             video.onseeked = null; // Clean up listener
             resolve(frames);
          }
        };

        video.onseeked = captureFrame;
        video.currentTime = interval;
      };

      video.onerror = (e) => {
        console.error("Video error:", e);
        reject(new Error("Error loading video for frame extraction."));
      };

      video.src = URL.createObjectURL(videoFile);
    });
  }, [videoFile]);

  const handleAnalyze = async () => {
    if (!videoFile) return;

    setIsLoading(true);
    setError('');
    setAnalysis(null);
    setProgress(0);
    
    try {
      const frames = await extractFrames();
      if(frames.length === 0) {
        throw new Error("Could not extract any frames from the video.");
      }
      const result = await analyzeExerciseFrames(frames);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'אירעה שגיאה בלתי צפויה במהלך הניתוח.');
    } finally {
      setIsLoading(false);
      setProgress(0);
    }
  };
  
  const triggerFileSelect = () => fileInputRef.current?.click();

  const WelcomeScreen = () => (
    <div className="text-center p-8 max-w-2xl mx-auto">
        <h1 className="text-5xl md:text-6xl font-extrabold text-white tracking-tight">
            העלה סרטון, קבל <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">משוב מקצועי</span>
        </h1>
        <p className="mt-6 text-lg text-gray-300">
            מאמן הכושר האישי שלך, מבוסס AI, מוכן לנתח את טכניקת האימון שלך. העלה סרטון קצר (עד 15 שניות) של ביצוע תרגיל כדי להתחיל.
        </p>
        <div className="mt-10">
            <button
                onClick={triggerFileSelect}
                className="bg-teal-500 text-white font-bold py-4 px-8 rounded-full hover:bg-teal-600 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-teal-500/20 text-xl"
            >
                בחר סרטון
            </button>
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="video/*"
                className="hidden"
            />
        </div>
    </div>
  );

  const VideoPreview = () => (
    <div className="w-full max-w-2xl mx-auto text-center" dir="rtl">
        <h2 className="text-3xl font-bold text-white mb-4">הסרטון שלך מוכן לניתוח</h2>
        <video src={videoUrl} controls className="w-full rounded-lg shadow-2xl border-2 border-gray-700 mb-6"></video>
        <div className="flex justify-center items-center gap-4">
             <button
                onClick={handleAnalyze}
                disabled={isLoading}
                className="bg-gradient-to-r from-teal-500 to-blue-600 text-white font-bold py-3 px-8 rounded-full hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
                נתח עכשיו
            </button>
            <button
                onClick={triggerFileSelect}
                disabled={isLoading}
                className="bg-gray-700 text-gray-200 font-semibold py-3 px-6 rounded-full hover:bg-gray-600 transition-colors duration-300 disabled:opacity-50"
            >
                החלף סרטון
            </button>
        </div>
        <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="video/*"
            className="hidden"
        />
    </div>
  );
  
  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col items-center justify-center p-4">
        <video ref={videoRef} className="hidden"></video>
        <canvas ref={canvasRef} className="hidden"></canvas>
        <main className="w-full">
            {!videoFile && <WelcomeScreen />}
            {videoFile && !analysis && !isLoading && !error && <VideoPreview />}
            
            {isLoading && (
              <div>
                {progress > 0 && progress < 100 && (
                   <div className="w-full max-w-md mx-auto text-center mb-4">
                       <p className="text-lg text-gray-300 mb-2">מפיק תמונות מהסרטון...</p>
                       <div className="w-full bg-gray-700 rounded-full h-2.5">
                          <div className="bg-teal-400 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div>
                       </div>
                   </div>
                )}
                <Loader />
              </div>
            )}

            {error && (
                <div className="text-center p-8 bg-red-900/50 border border-red-500 rounded-lg max-w-xl mx-auto" dir="rtl">
                    <h3 className="text-2xl font-bold text-red-400 mb-2">אופס, משהו השתבש</h3>
                    <p className="text-red-200">{error}</p>
                    <button
                        onClick={() => { setVideoFile(null); setError(''); }}
                        className="mt-6 bg-red-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-red-700 transition-colors"
                    >
                        נסה שוב
                    </button>
                </div>
            )}

            {analysis && videoUrl && <AnalysisDisplay analysis={analysis} videoUrl={videoUrl} />}
        </main>
    </div>
  );
};

export default App;
