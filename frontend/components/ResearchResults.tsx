'use client';

import { useState, useEffect, useRef } from 'react';
import {
  SearchIcon,
  DocumentIcon,
  WriteIcon,
  ReviewIcon,
  SuccessIcon,
  ReportIcon,
  SourcesIcon,
  SpinnerIcon,
} from '@/components/Icons';

interface ResearchResultsProps {
  researchId: string;
  topic: string;
  onReset: () => void;
}

interface ResearchData {
  status: string;
  topic: string;
  result?: {
    search_results: string;
    scraped_content: string;
    report: string;
    feedback: string;
  };
  error?: string;
}

type ViewMode = 'progress' | 'report' | 'review' | 'sources';

const AGENT_STAGES = [
  { key: 'search', label: 'Search Agent', description: 'Finding reliable sources on the web', icon: SearchIcon },
  { key: 'read', label: 'Reader Agent', description: 'Extracting content from best sources', icon: DocumentIcon },
  { key: 'write', label: 'Writer Agent', description: 'Generating structured report', icon: WriteIcon },
  { key: 'critic', label: 'Critic Agent', description: 'Reviewing report quality', icon: ReviewIcon },
];

export default function ResearchResults({ researchId, topic, onReset }: ResearchResultsProps) {
  const [data, setData] = useState<ResearchData | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<ViewMode>('progress');
  const [currentAgent, setCurrentAgent] = useState<string>('Initializing...');
  const [activeStage, setActiveStage] = useState<number>(0);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const currentViewRef = useRef(currentView);

  useEffect(() => {
    currentViewRef.current = currentView;
  }, [currentView]);

  useEffect(() => {
    const pollResearch = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

        const response = await fetch(`${API_URL}/api/research/${researchId}`);

        if (response.status === 404) {
          setSessionExpired(true);
          setLoading(false);
          return;
        }

        const result = await response.json();
        setData(result);

        if (result.status === 'running') {
          const elapsed = Date.now() - startTime;
          const stageIndex = Math.min(Math.floor(elapsed / 5000), AGENT_STAGES.length - 1);
          setActiveStage(stageIndex);
          setCurrentAgent(AGENT_STAGES[stageIndex].label + ' - ' + AGENT_STAGES[stageIndex].description);
        }

        if (result.status === 'completed' && !hasCompleted) {
          setHasCompleted(true);
          setLoading(false);
          setActiveStage(AGENT_STAGES.length - 1);
          if (currentViewRef.current === 'progress') {
            setCurrentView('report');
          }
        } else if (result.status === 'failed') {
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to fetch research:', err);
      }
    };

    const startTime = Date.now();
    const interval = setInterval(pollResearch, 2000);
    pollResearch();

    return () => clearInterval(interval);
  }, [researchId]);

  useEffect(() => {
    setHasCompleted(false);
  }, [researchId]);

  const formatTextOutput = (text: string) => {
    return text
      .replace(/#{1,6}\s/g, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*\*/g, '$1')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1')
      .split('\n')
      .map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) return null;
        return (
          <p key={idx} className="mb-3 leading-relaxed">
            {trimmed}
          </p>
        );
      })
      .filter(Boolean);
  };

  const views: ViewMode[] = ['progress', 'report', 'review', 'sources'];
  const viewTitles = {
    progress: 'Agent Progress',
    report: 'Research Report',
    review: 'Quality Review',
    sources: 'Sources & Data',
  };

  const canNavigate = !loading && data?.status === 'completed';
  const currentIndex = views.indexOf(currentView);
  const progressPercent = Math.round((activeStage / (AGENT_STAGES.length - 1)) * 100);

  const navigateLeft = () => {
    if (currentIndex > 0) {
      setCurrentView(views[currentIndex - 1]);
    }
  };

  const navigateRight = () => {
    if (currentIndex < views.length - 1) {
      setCurrentView(views[currentIndex + 1]);
    }
  };

  const getStatusBadge = () => {
    if (!data) return null;

    const statusStyles: Record<string, string> = {
      running: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
    };

    const statusText: Record<string, string> = {
      running: 'Running',
      completed: 'Completed',
      failed: 'Failed',
    };

    return (
      <span className={`px-3 py-1.5 rounded-full text-xs font-semibold sm:px-4 sm:py-2 sm:text-sm ${statusStyles[data.status as keyof typeof statusStyles]}`}>
        {statusText[data.status as keyof typeof statusText]}
      </span>
    );
  };

  const StageStep = ({ stage, index }: { stage: typeof AGENT_STAGES[number]; index: number }) => {
    const isActive = index === activeStage;
    const isComplete = index < activeStage;
    const Icon = stage.icon;

    return (
      <div className="flex items-center space-x-2 sm:space-x-3 p-2 sm:p-3 rounded-lg transition duration-300 group">
        <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-bold text-[10px] sm:text-xs shadow-sm transition-all duration-300 relative`}>
          {isComplete ? (
            <>
              <SuccessIcon size={10} sm:size={14} className="text-white" />
              <span className="absolute inset-0 flex items-center justify-center text-[9px] sm:text-xs font-bold opacity-50">
                {index + 1}
              </span>
            </>
          ) : isActive ? (
            <>
              <SpinnerIcon size={10} sm:size={14} className="text-indigo-600 animate-spin" />
              <span className="absolute inset-0 flex items-center justify-center text-[9px] sm:text-xs font-bold opacity-50">
                {index + 1}
              </span>
            </>
          ) : (
            <span className="text-gray-500 font-bold">
              {index + 1}
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-xs sm:text-sm font-semibold transition-colors duration-300 leading-tight`}>
            {stage.label}
          </p>
          <p className="text-[10px] sm:text-xs text-gray-500 leading-tight">{stage.description}</p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4 sm:space-y-6 min-h-screen bg-gray-50 text-gray-900 py-4 sm:py-12 px-4 sm:px-6">
      <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 sm:mb-6 pb-3 sm:pb-6 border-b">
          <div className="mb-2 sm:mb-0">
            <h2 className="text-lg sm:text-2xl font-bold text-gray-900 mb-1 sm:mb-2">Research: {topic}</h2>
            <p className="text-xs sm:text-sm text-gray-600">{viewTitles[currentView]}</p>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
            {getStatusBadge()}
            <button
              onClick={onReset}
              className="px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition text-sm"
            >
              New Research
            </button>
          </div>
        </div>

        {/* Session Expired State */}
        {sessionExpired && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 sm:p-8 text-center">
            <div className="bg-amber-100 rounded-full p-3 sm:p-4 inline-flex items-center justify-center mb-3 sm:mb-4">
              <SourcesIcon size={24} sm:size={32} className="text-amber-600" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-amber-900 mb-2">Research Session Expired</h3>
            <p className="text-sm text-amber-700 mb-4 sm:mb-6">
              This research session is no longer available on the server. The backend may have been restarted, clearing stored results.
            </p>
            <button
              onClick={onReset}
              className="px-4 sm:px-6 py-2 sm:py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition"
            >
              Start New Research
            </button>
          </div>
        )}

        {!sessionExpired && (
          <>
            {/* Progress Stepper */}
            <div className="mb-4 sm:mb-6">
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="text-xs sm:text-sm font-semibold text-gray-700">Progress</span>
                <span className="text-xs sm:text-sm font-medium text-indigo-600">{progressPercent}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2">
                <div
                  className="h-1.5 sm:h-2 bg-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="mt-3 sm:mt-4 space-y-1 sm:space-y-2">
                {AGENT_STAGES.map((stage, idx) => (
                  <StageStep key={stage.key} stage={stage} index={idx} />
                ))}
              </div>
            </div>

            {/* Navigation Buttons */}
            {canNavigate && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-0 mb-4 sm:mb-6">
                <button
                  onClick={navigateLeft}
                  disabled={currentIndex === 0}
                  className="w-full sm:w-auto flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2 bg-indigo-100 hover:bg-indigo-200 disabled:bg-gray-100 disabled:text-gray-400 text-indigo-700 rounded-lg transition disabled:cursor-not-allowed text-sm"
                >
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span className="hidden sm:inline">Previous</span>
                </button>

                <div className="flex gap-1 sm:gap-2">
                  {views.map((view, idx) => (
                    <button
                      key={view}
                      onClick={() => setCurrentView(view)}
                      className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition ${
                        currentView === view ? 'bg-indigo-600' : 'bg-gray-300 hover:bg-gray-400'
                      }`}
                      title={viewTitles[view]}
                    />
                  ))}
                </div>

                <button
                  onClick={navigateRight}
                  disabled={currentIndex === views.length - 1}
                  className="w-full sm:w-auto flex items-center justify-center sm:justify-end gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2 bg-indigo-100 hover:bg-indigo-200 disabled:bg-gray-100 disabled:text-gray-400 text-indigo-700 rounded-lg transition disabled:cursor-not-allowed text-sm"
                >
                  <span className="hidden sm:inline">Next</span>
                  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            )}

            {/* Content Area */}
            <div className="min-h-[300px] sm:min-h-[400px]">
              {currentView === 'progress' && (
                <div className="space-y-4 sm:space-y-6">
                  {loading ? (
                    <>
                      <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-4 sm:p-6">
                        <div className="flex items-center space-x-3 sm:space-x-4">
                          <div className="animate-spin h-6 w-6 sm:h-8 sm:w-8 border-4 border-indigo-600 border-t-transparent rounded-full"></div>
                          <div>
                            <p className="text-base sm:text-lg font-semibold text-indigo-900">{currentAgent}</p>
                            <p className="text-xs sm:text-sm text-indigo-600">Processing your research request...</p>
                          </div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-6 sm:py-12">
                      <div className="bg-green-100 rounded-full p-3 sm:p-4 inline-flex items-center justify-center mb-4 sm:mb-4">
                        <SuccessIcon size={24} sm:size={32} className="text-green-600" />
                      </div>
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Research Complete!</h3>
                      <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">All agents have finished processing your request</p>
                      <button
                        onClick={() => setCurrentView('report')}
                        className="w-full sm:w-auto px-4 sm:px-6 py-2 sm:py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition"
                      >
                        View Research Report →
                      </button>
                    </div>
                  )}
                </div>
              )}

              {currentView === 'report' && data?.result && (
                <div className="prose prose-base sm:prose-lg max-w-none">
                  <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl p-4 sm:p-8">
                    <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                      <ReportIcon size={24} sm:size={32} className="text-indigo-600" />
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 m-0">Research Report</h3>
                    </div>
                    <div className="text-sm sm:text-base text-gray-800 space-y-3 sm:space-y-4">
                      {formatTextOutput(data.result.report)}
                    </div>
                  </div>
                </div>
              )}

              {currentView === 'review' && data?.result && (
                <div className="prose prose-base sm:prose-lg max-w-none">
                  <div className="bg-purple-50 rounded-xl p-4 sm:p-8">
                    <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
                      <ReviewIcon size={24} sm:size={32} className="text-purple-600" />
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900 m-0">Quality Review</h3>
                    </div>
                    <div className="text-sm sm:text-base text-gray-800 space-y-3 sm:space-y-4">
                      {formatTextOutput(data.result.feedback)}
                    </div>
                  </div>
                </div>
              )}

              {currentView === 'sources' && data?.result && (
                <div className="space-y-4 sm:space-y-6">
                  <div className="bg-green-50 rounded-xl p-4 sm:p-6">
                    <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                      <SourcesIcon size={24} sm:size={32} className="text-green-600" />
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900">Search Results</h3>
                    </div>
                    <div className="text-xs sm:text-sm text-gray-700 space-y-2 sm:space-y-2 max-h-64 sm:max-h-96 overflow-y-auto">
                      {formatTextOutput(data.result.search_results)}
                    </div>
                  </div>

                  <div className="bg-blue-50 rounded-xl p-4 sm:p-6">
                    <div className="flex items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
                      <DocumentIcon size={24} sm:size={32} className="text-blue-600" />
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900">Extracted Content</h3>
                    </div>
                    <div className="text-xs sm:text-sm text-gray-700 space-y-2 sm:space-y-2 max-h-64 sm:max-h-96 overflow-y-auto">
                      {formatTextOutput(data.result.scraped_content.substring(0, 2000))}
                      {data.result.scraped_content.length > 2000 && (
                        <p className="text-xs sm:text-sm text-gray-500 italic">... (truncated for display)</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {data?.status === 'failed' && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 sm:px-6 py-3 sm:py-4 rounded-lg">
                  <p className="font-semibold">Research failed</p>
                  <p className="text-xs sm:text-sm mt-1">{data.error}</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
