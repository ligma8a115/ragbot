
import React, { useState, useCallback } from 'react';
import { parseResume, matchResumeToJob } from './services/geminiService';
import type { ResumeData, MatchResult } from './types';
import CandidateCard from './components/CandidateCard';
import Chatbot from './components/Chatbot';

const App: React.FC = () => {
  const [resumes, setResumes] = useState<File[]>([]);
  const [jobDescription, setJobDescription] = useState('');
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatContext, setChatContext] = useState<ResumeData | null>(null);
  
  const handleResumeUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setResumes(Array.from(event.target.files));
      setMatchResults([]);
    }
  };

  const handleMatch = useCallback(async () => {
    if (resumes.length === 0 || !jobDescription.trim()) {
      setError("Please upload resumes and provide a job description.");
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setMatchResults([]);

    const results: MatchResult[] = [];
    for (const file of resumes) {
      try {
        const parsedData = await parseResume(file);
        if (parsedData) {
          const match = await matchResumeToJob(parsedData, jobDescription);
          if (match) {
            results.push(match);
          }
        }
      } catch (e) {
        console.error(`Failed to process ${file.name}:`, e);
        setError(`Failed to process ${file.name}. Check console for details.`);
      }
    }
    
    results.sort((a, b) => b.score - a.score);
    setMatchResults(results);
    setIsLoading(false);
  }, [resumes, jobDescription]);

  const openChatWithContext = (resume: ResumeData) => {
    setChatContext(resume);
    setIsChatOpen(true);
  };

  return (
    <div className="min-h-screen text-slate-800 dark:text-slate-200">
      <header className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-sky-600 dark:text-sky-400">Smart Recruit AI</h1>
        </div>
      </header>

      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="bg-white dark:bg-slate-800/50 p-6 rounded-2xl shadow-lg mb-8">
          <h2 className="text-xl font-semibold mb-4">1. Upload Resumes</h2>
          <div className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-6 text-center">
            <input 
              type="file" 
              multiple 
              onChange={handleResumeUpload} 
              className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
              accept="image/png, image/jpeg, application/pdf"
            />
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {resumes.length > 0 ? `${resumes.length} file(s) selected.` : 'PNG, JPG, or PDF files.'}
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800/50 p-6 rounded-2xl shadow-lg mb-8">
          <h2 className="text-xl font-semibold mb-4">2. Enter Job Description</h2>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste the full job description here..."
            className="w-full h-48 p-3 bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
          />
        </div>
        
        <div className="text-center mb-8">
          <button
            onClick={handleMatch}
            disabled={isLoading}
            className="bg-sky-600 text-white font-bold py-3 px-8 rounded-full hover:bg-sky-700 transition-all text-lg shadow-md hover:shadow-lg disabled:bg-slate-400 disabled:cursor-not-allowed"
          >
            {isLoading ? 'Analyzing...' : 'Find Best Matches'}
          </button>
          {error && <p className="text-red-500 mt-4">{error}</p>}
        </div>

        {isLoading && (
          <div className="text-center">
            <p>Processing resumes... This may take a moment.</p>
          </div>
        )}
        
        {matchResults.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-6 text-center">Match Results</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {matchResults.map((match, index) => (
                <CandidateCard 
                  key={index} 
                  match={match} 
                  onAsk={() => openChatWithContext(match.resume)} 
                />
              ))}
            </div>
          </div>
        )}
      </main>

      {isChatOpen && <Chatbot context={chatContext} onClose={() => setIsChatOpen(false)} />}
    </div>
  );
};

export default App;
