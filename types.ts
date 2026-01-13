
export type Severity = 'High' | 'Medium' | 'Low';
export type EscalationTarget = 'SRE_ONCALL' | 'DB_ONCALL' | 'SECURITY_ONCALL' | 'NONE';

export interface Citation {
  doc: string;
  chunk_id: string;
}

export interface TriageResult {
  incident_id: number;
  severity: Severity;
  service_name: string;
  summary: string;
  probable_cause: string;
  recommended_steps: string[];
  citations: Citation[];
  escalate: boolean;
  escalation_target: EscalationTarget;
  confidence: number;
}

export interface Runbook {
  doc_id: string;
  service_name: string;
  text: string;
}

export interface IncidentLog {
  id: string;
  raw: string;
}

export interface PipelineStep {
  name: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'skipped';
  output?: any;
  error?: string;
  retries?: number;
}

export interface WorkflowState {
  incidentLog: string;
  parsedData: Partial<TriageResult> | null;
  retrievedChunks: Runbook[];
  generatedResult: TriageResult | null;
  validated: boolean;
  guardrailChecked: boolean;
  steps: PipelineStep[];
}

export interface BenchmarkStats {
  baselineValid: number;
  ragValid: number;
  baselineTime: number;
  ragTime: number;
  citationCorrectness: number;
  escalations: number;
}
