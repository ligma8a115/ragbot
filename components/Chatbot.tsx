
import React, { useState, useRef, useEffect } from 'react';
import type { ChatMessage, ResumeData, GroundingSource } from '../types';
import { chatWithRAG } from '../services/geminiService';

interface ChatbotProps {
  onClose: () => void;
  context: ResumeData | null;
}

const SourceLink: React.FC<{source: GroundingSource}> = ({ source }) => (
    <a 
        href={source.uri} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="block max-w-xs truncate text-xs bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 rounded-full px-3 py-1 transition-colors"
    >
        {source.title || source.uri}
    </a>
);

const Chatbot: React.FC<ChatbotProps> = ({ onClose, context }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [messages]);
  
  useEffect(() => {
    const welcomeText = context 
      ? `I'm ready to answer questions about ${context.name}. What would you like to know?` 
      : "Hello! I'm your recruitment assistant. How can I help you today?";
      
    setMessages([{ role: 'model', parts: [{ text: welcomeText }] }]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context]);

  const handleSend = async () => {
    if (!query.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: query }] };
    setMessages(prev => [...prev, userMessage]);
    setQuery('');
    setIsLoading(true);

    const historyForApi = messages.map(msg => ({ role: msg.role, parts: msg.parts }));

    const response = await chatWithRAG(historyForApi, query, context || undefined);
    
    const modelMessage: ChatMessage = { role: 'model', parts: [{ text: response.text }], sources: response.sources };
    setMessages(prev => [...prev, modelMessage]);
    setIsLoading(false);
  };
  
  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-2xl h-[90vh] flex flex-col">
        <header className="p-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-800 dark:text-white">Recruitment Assistant</h2>
            {context && <p className="text-sm text-slate-500 dark:text-slate-400">Discussing: {context.name}</p>}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">&times;</button>
        </header>
        
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'model' && <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">AI</div>}
              <div className={`max-w-md rounded-xl px-4 py-3 ${msg.role === 'user' ? 'bg-sky-600 text-white' : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-200'}`}>
                <p className="whitespace-pre-wrap">{msg.parts[0].text}</p>
                {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-4 space-y-2">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Sources:</p>
                        <div className="flex flex-wrap gap-2">
                            {msg.sources.map((source, i) => <SourceLink key={i} source={source} />)}
                        </div>
                    </div>
                )}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full bg-sky-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">AI</div>
              <div className="max-w-md rounded-xl px-4 py-3 bg-slate-100 dark:bg-slate-700 flex items-center">
                <div className="dot-flashing"></div>
                <style>{`.dot-flashing{position:relative;width:10px;height:10px;border-radius:5px;background-color:#9880ff;color:#9880ff;animation:dot-flashing 1s infinite linear alternate;animation-delay:.5s}.dot-flashing::before,.dot-flashing::after{content:'';display:inline-block;position:absolute;top:0}.dot-flashing::before{left:-15px;width:10px;height:10px;border-radius:5px;background-color:#9880ff;color:#9880ff;animation:dot-flashing 1s infinite alternate;animation-delay:0s}.dot-flashing::after{left:15px;width:10px;height:10px;border-radius:5px;background-color:#9880ff;color:#9880ff;animation:dot-flashing 1s infinite alternate;animation-delay:1s}@keyframes dot-flashing{0%{background-color:#9880ff}50%,100%{background-color:rgba(152,128,255,.2)}}`}</style>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </main>
        
        <footer className="p-4 border-t border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask a question..."
              className="flex-1 bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-sky-500 dark:text-white"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !query.trim()}
              className="bg-sky-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-sky-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-opacity-50"
            >
              Send
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Chatbot;
