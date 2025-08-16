
import React, { useState } from 'react';
import type { Page, AnalysisResult, SPTDraft } from './types';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ChatInterface from './components/ChatInterface';
import ReportAnalyzer from './components/ReportAnalyzer';
import SPTGenerator from './components/SPTGenerator';
import ReportingGuide from './components/ReportingGuide';

function App() {
  const [activePage, setActivePage] = useState<Page>('qa');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [sptDraft, setSptDraft] = useState<SPTDraft | null>(null);

  const renderContent = () => {
    switch (activePage) {
      case 'qa':
        return <ChatInterface />;
      case 'analyze':
        return <ReportAnalyzer setAnalysisResult={setAnalysisResult} setSptDraft={setSptDraft} />;
      case 'spt':
        return <SPTGenerator analysisResult={analysisResult} sptDraft={sptDraft} setSptDraft={setSptDraft} />;
      case 'guide':
        return <ReportingGuide />;
      default:
        return <ChatInterface />;
    }
  };

  return (
    <div className="flex h-screen bg-[#f7fafc] text-[#21372d]">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-[#cce3de]/20">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export default App;
