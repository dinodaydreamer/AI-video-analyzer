
export interface Shot {
  shot: string;
  description: string;
  prompt: string;
}

export interface AnalysisResult {
  script: string;
  techniques: string;
  plan: string;
  storyboard: Shot[];
}
