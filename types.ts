
export type Page = 'qa' | 'analyze' | 'spt' | 'guide';

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

export interface AnalysisResult {
  summary: string;
  keyMetrics: { metric: string; value: string }[];
  potentialIssues: string[];
}

export interface SPTPart {
  partName: string;
  fields: { fieldName: string; value: string | number }[];
}

export interface SPTDraft {
  title: string;
  taxpayerProfile: {
    name: string;
    npwp: string;
  };
  sections: SPTPart[];
}
