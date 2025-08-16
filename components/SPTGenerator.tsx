
import React, { useState } from 'react';
import type { AnalysisResult, SPTDraft } from '../types';
import { generateSPTDraftFromAnalysis } from '../services/geminiService';
import Card from './common/Card';
import Spinner from './common/Spinner';

interface SPTGeneratorProps {
  analysisResult: AnalysisResult | null;
  sptDraft: SPTDraft | null;
  setSptDraft: (draft: SPTDraft | null) => void;
}

const SPTGenerator: React.FC<SPTGeneratorProps> = ({ analysisResult, sptDraft, setSptDraft }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!analysisResult) return;
    setIsLoading(true);
    setError(null);
    try {
      const draft = await generateSPTDraftFromAnalysis(analysisResult);
      setSptDraft(draft);
    } catch (err) {
      console.error(err);
      setError('Failed to generate the SPT draft. Please try analyzing the report again.');
    } finally {
      setIsLoading(false);
    }
  };

   const handleDownloadJson = () => {
    if (!sptDraft) return;
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(sptDraft, null, 2)
    )}`;
    const link = document.createElement("a");
    link.href = jsonString;
    link.download = "spt_draft.json";
    link.click();
  };

  if (!analysisResult) {
    return (
      <div className="text-center py-16">
        <Card className="max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-[#21372d]">Generate SPT Draft</h2>
          <p className="mt-2 text-[#6b9080]">Please analyze a financial report first. The analysis results are required to generate an SPT draft.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold text-[#21372d]">SPT Draft Generator</h2>
      <p className="text-[#6b9080]">Based on the financial report analysis, you can generate a draft of your Annual Tax Return (SPT).</p>
      
      {!sptDraft && (
        <Card className="text-center">
          <p className="mb-4 text-[#21372d]">Analysis results are ready.</p>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="px-8 py-3 bg-[#21372d] text-white font-semibold rounded-lg shadow-md hover:bg-[#6b9080] disabled:bg-gray-400 transition-colors"
          >
            {isLoading ? <Spinner /> : 'Generate SPT Draft'}
          </button>
        </Card>
      )}
      
      {isLoading && (
        <div className="flex justify-center items-center p-8">
          <Spinner size="12" />
          <p className="ml-4 text-lg text-[#21372d]">AI is preparing your SPT draft...</p>
        </div>
      )}

      {error && (
        <Card className="bg-red-100 border border-red-400 text-red-700">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </Card>
      )}

      {sptDraft && (
        <Card>
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-2xl font-bold text-[#21372d]">{sptDraft.title}</h3>
                    <p className="text-[#6b9080]">{sptDraft.taxpayerProfile.name} - {sptDraft.taxpayerProfile.npwp}</p>
                </div>
                 <button
                    onClick={handleDownloadJson}
                    className="px-4 py-2 bg-[#6b9080] text-white font-semibold rounded-lg shadow-sm hover:bg-[#21372d] transition-colors"
                >
                    Download JSON
                </button>
            </div>
          
          <div className="mt-6 space-y-4">
            {sptDraft.sections.map((section, index) => (
              <div key={index} className="border border-[#cce3de] rounded-lg p-4">
                <h4 className="font-bold text-lg text-[#21372d] mb-3">{section.partName}</h4>
                <div className="space-y-2">
                  {section.fields.map((field, fieldIndex) => (
                    <div key={fieldIndex} className="flex justify-between items-center text-sm border-b border-gray-200 py-2">
                      <span className="text-[#6b9080]">{field.fieldName}</span>
                      <span className="font-mono text-[#21372d] bg-[#cce3de]/50 px-2 py-1 rounded">{field.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default SPTGenerator;
