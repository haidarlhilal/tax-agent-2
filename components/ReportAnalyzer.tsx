
import React, { useState } from 'react';
import type { AnalysisResult, SPTDraft } from '../types';
import { analyzeFinancialReport } from '../services/geminiService';
import Card from './common/Card';
import Spinner from './common/Spinner';
import FileUpload from './common/FileUpload';

interface ReportAnalyzerProps {
  setAnalysisResult: (result: AnalysisResult | null) => void;
  setSptDraft: (draft: SPTDraft | null) => void;
}

const ReportAnalyzer: React.FC<ReportAnalyzerProps> = ({ setAnalysisResult, setSptDraft }) => {
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setResult(null);
    setError(null);
    setAnalysisResult(null);
    setSptDraft(null);
  };

  const handleAnalyze = async () => {
    if (!file) {
      setError('Please select a file first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setResult(null);
    setAnalysisResult(null);
    
    try {
      const analysisData = await analyzeFinancialReport(file);
      setResult(analysisData);
      setAnalysisResult(analysisData);
    } catch (err) {
      console.error(err);
      setError('Failed to analyze the report. The file might be corrupted or in an unsupported format. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h2 className="text-3xl font-bold text-[#21372d]">Financial Report Analysis</h2>
      <p className="text-[#6b9080]">Upload your financial report (e.g., balance sheet, income statement) to get an AI-powered analysis and identify potential tax issues.</p>
      
      <Card>
        <FileUpload onFileSelect={handleFileSelect} />
        {file && (
          <div className="mt-4 text-center">
            <button
              onClick={handleAnalyze}
              disabled={isLoading}
              className="px-8 py-3 bg-[#21372d] text-white font-semibold rounded-lg shadow-md hover:bg-[#6b9080] disabled:bg-gray-400 transition-colors"
            >
              {isLoading ? 'Analyzing...' : 'Analyze Report'}
            </button>
          </div>
        )}
      </Card>

      {isLoading && (
        <div className="flex justify-center items-center p-8">
          <Spinner size="12" />
          <p className="ml-4 text-lg text-[#21372d]">AI is analyzing your document...</p>
        </div>
      )}

      {error && (
        <Card className="bg-red-100 border border-red-400 text-red-700">
          <p className="font-bold">Error</p>
          <p>{error}</p>
        </Card>
      )}

      {result && (
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-[#21372d]">Analysis Results</h3>
          <Card>
            <h4 className="font-bold text-lg text-[#21372d] mb-2">Financial Summary</h4>
            <p className="text-[#6b9080]">{result.summary}</p>
          </Card>
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <h4 className="font-bold text-lg text-[#21372d] mb-2">Key Metrics</h4>
              <ul className="space-y-2">
                {result.keyMetrics.map((metric, index) => (
                  <li key={index} className="flex justify-between">
                    <span className="font-medium text-[#21372d]">{metric.metric}</span>
                    <span className="font-mono text-[#6b9080]">{metric.value}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card>
              <h4 className="font-bold text-lg text-[#21372d] mb-2">Potential Tax Issues & Optimizations</h4>
              <ul className="list-disc list-inside space-y-2 text-[#6b9080]">
                {result.potentialIssues.map((issue, index) => (
                  <li key={index}>{issue}</li>
                ))}
              </ul>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportAnalyzer;
