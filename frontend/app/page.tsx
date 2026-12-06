'use client';

import { useState } from 'react';
import ResearchForm from '@/components/ResearchForm';
import ResearchResults from '@/components/ResearchResults';

export const dynamic = 'force-dynamic';

export default function Home() {
  const [researchId, setResearchId] = useState<string | null>(null);
  const [topic, setTopic] = useState<string>('');

  const handleResearchStart = (id: string, topic: string) => {
    setResearchId(id);
    setTopic(topic);
  };

  const handleReset = () => {
    setResearchId(null);
    setTopic('');
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">
            AI Research Assistant
          </h1>
          <p className="text-xl text-gray-600">
            Multi-agent research system powered by LangChain
          </p>
        </div>

        {!researchId ? (
          <ResearchForm onResearchStart={handleResearchStart} />
        ) : (
          <ResearchResults 
            researchId={researchId} 
            topic={topic} 
            onReset={handleReset}
          />
        )}
      </div>
    </main>
  );
}
