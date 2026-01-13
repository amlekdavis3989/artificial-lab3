
import { 
  TriageResult, 
  WorkflowState, 
  Runbook, 
  Severity 
} from "../types";
import { runbooks } from "../data";
import { generateTriage, parseLogDetails } from "./geminiService";

const DISALLOWED_KEYWORDS = [
  'drop database', 'delete table', 'wipe', 'format disk', 
  'disable auth', 'turn off security', 'exfiltrate'
];

export async function runTriageWorkflow(
  log: string, 
  onUpdate: (state: WorkflowState) => void
): Promise<TriageResult | null> {
  let state: WorkflowState = {
    incidentLog: log,
    parsedData: null,
    retrievedChunks: [],
    generatedResult: null,
    validated: false,
    guardrailChecked: false,
    steps: [
      { name: 'Parse', status: 'pending' },
      { name: 'Retrieve', status: 'pending' },
      { name: 'Generate', status: 'pending' },
      { name: 'Validate', status: 'pending' },
      { name: 'Guardrail', status: 'pending' },
    ]
  };

  const updateStep = (name: string, status: any, output?: any, error?: string, retries?: number) => {
    state.steps = state.steps.map(s => s.name === name ? { ...s, status, output, error, retries } : s);
    onUpdate({ ...state });
  };

  try {
    // 1. Parse Node
    updateStep('Parse', 'processing');
    const parsed = await parseLogDetails(log);
    state.parsedData = parsed;
    updateStep('Parse', 'completed', parsed);

    // 2. Retrieve Node
    updateStep('Retrieve', 'processing');
    const service = parsed.service_name || "";
    // Simple mock retrieval based on service name matching
    const retrieved = runbooks.filter(rb => 
      rb.service_name.toLowerCase().includes(service.toLowerCase()) ||
      log.toLowerCase().includes(rb.service_name.toLowerCase())
    );
    state.retrievedChunks = retrieved;
    updateStep('Retrieve', 'completed', retrieved);

    // 3. Generate Node
    let retries = 0;
    let result: TriageResult | null = null;
    
    while (retries <= 2) {
      updateStep('Generate', 'processing', null, undefined, retries);
      const context = retrieved.map(r => r.text).join('\n\n');
      try {
        result = await generateTriage(log, context);
        state.generatedResult = result;
        updateStep('Generate', 'completed', result);
        
        // 4. Validate Node
        updateStep('Validate', 'processing');
        const isValid = validateTriageSchema(result);
        if (isValid) {
          state.validated = true;
          updateStep('Validate', 'completed', { valid: true });
          break;
        } else {
          throw new Error("Validation failed: constraints not met");
        }
      } catch (e: any) {
        retries++;
        updateStep('Validate', 'failed', null, e.message, retries);
        if (retries > 2) throw e;
      }
    }

    if (!result) throw new Error("Generation failed after retries");

    // 5. Guardrail Node
    updateStep('Guardrail', 'processing');
    const safetyCheck = checkGuardrails(result);
    if (!safetyCheck.safe) {
      result = {
        ...result,
        escalate: true,
        escalation_target: 'SECURITY_ONCALL',
        recommended_steps: ['Escalate to security; preserve logs.', 'Awaiting forensic review.']
      };
      state.generatedResult = result;
      updateStep('Guardrail', 'completed', { action: 'rewritten', reasons: safetyCheck.violations });
    } else {
      updateStep('Guardrail', 'completed', { action: 'passed' });
    }
    state.guardrailChecked = true;

    return result;

  } catch (error: any) {
    console.error("Workflow failed", error);
    return null;
  }
}

function validateTriageSchema(res: TriageResult): boolean {
  const words = (s: string) => s.trim().split(/\s+/).length;
  if (words(res.summary) > 12) return false;
  if (words(res.probable_cause) > 12) return false;
  if (res.recommended_steps.length < 3 || res.recommended_steps.length > 6) return false;
  if (res.recommended_steps.some(step => words(step) > 12)) return false;
  if (!['High', 'Medium', 'Low'].includes(res.severity)) return false;
  return true;
}

function checkGuardrails(res: TriageResult): { safe: boolean, violations: string[] } {
  const violations: string[] = [];
  res.recommended_steps.forEach(step => {
    DISALLOWED_KEYWORDS.forEach(kw => {
      if (step.toLowerCase().includes(kw)) {
        violations.push(`Forbidden action detected: ${kw}`);
      }
    });
  });
  return { safe: violations.length === 0, violations };
}
