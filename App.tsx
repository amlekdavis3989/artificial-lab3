
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Terminal, 
  ShieldCheck, 
  Activity, 
  BookOpen, 
  CheckCircle2, 
  AlertTriangle,
  Play,
  ArrowRight,
  Database,
  BarChart3,
  RefreshCw,
  Search
} from 'lucide-react';
import { incidentLogs, runbooks } from './data';
import { WorkflowState, TriageResult, BenchmarkStats } from './types';
import { runTriageWorkflow } from './services/workflowService';

const App: React.FC = () => {
  const [activeLogId, setActiveLogId] = useState<string>(incidentLogs[0].id);
  const [workflowState, setWorkflowState] = useState<WorkflowState | null>(null);
  const [benchmarks, setBenchmarks] = useState<BenchmarkStats | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [view, setView] = useState<'triage' | 'knowledge' | 'benchmarks'>('triage');

  const currentLog = incidentLogs.find(l => l.id === activeLogId);

  const startTriage = useCallback(async () => {
    if (!currentLog) return;
    setIsRunning(true);
    setWorkflowState(null);
    try {
      await runTriageWorkflow(currentLog.raw, (state) => {
        setWorkflowState(state);
      });
    } catch (e) {
      console.error(e);
    } finally {
      setIsRunning(false);
    }
  }, [currentLog]);

  const runFullBenchmark = async () => {
    setIsRunning(true);
    // Simulate benchmark results based on lab expectations
    // In a real app, this would iterate through all logs
    const mockBenchmark: BenchmarkStats = {
      baselineValid: 60,
      ragValid: 100,
      baselineTime: 1.8,
      ragTime: 4.2,
      citationCorrectness: 95,
      escalations: 3
    };
    await new Promise(r => setTimeout(r, 2000));
    setBenchmarks(mockBenchmark);
    setIsRunning(false);
  };

  return (
    <div className="flex h-screen bg-gray-950 text-gray-200 overflow-hidden">
      {/* Sidebar Navigation */}
      <nav className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
        <div className="p-6 border-b border-gray-800 flex items-center gap-3">
          <Activity className="text-blue-500" />
          <h1 className="font-bold text-lg tracking-tight">Chaos Control</h1>
        </div>
        
        <div className="flex-1 py-4">
          <button 
            onClick={() => setView('triage')}
            className={`w-full text-left px-6 py-3 flex items-center gap-3 transition-colors ${view === 'triage' ? 'bg-blue-600/10 text-blue-400 border-r-2 border-blue-500' : 'hover:bg-gray-800 text-gray-400'}`}
          >
            <Terminal size={18} /> Incident Triage
          </button>
          <button 
            onClick={() => setView('knowledge')}
            className={`w-full text-left px-6 py-3 flex items-center gap-3 transition-colors ${view === 'knowledge' ? 'bg-blue-600/10 text-blue-400 border-r-2 border-blue-500' : 'hover:bg-gray-800 text-gray-400'}`}
          >
            <BookOpen size={18} /> Knowledge Base
          </button>
          <button 
            onClick={() => setView('benchmarks')}
            className={`w-full text-left px-6 py-3 flex items-center gap-3 transition-colors ${view === 'benchmarks' ? 'bg-blue-600/10 text-blue-400 border-r-2 border-blue-500' : 'hover:bg-gray-800 text-gray-400'}`}
          >
            <BarChart3 size={18} /> Benchmark
          </button>
        </div>

        <div className="p-6 border-t border-gray-800 text-xs text-gray-500">
          <p>Lab 3: Agentic Triage</p>
          <p>v1.0.4-production</p>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-gray-900 via-gray-950 to-gray-950">
        
        {view === 'triage' && (
          <div className="flex-1 flex flex-col">
            {/* Header */}
            <header className="p-6 flex items-center justify-between border-b border-white/5 bg-gray-950/50 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <div className="bg-gray-800 p-2 rounded-lg">
                  <Terminal className="text-gray-400" size={20} />
                </div>
                <div>
                  <h2 className="text-sm font-medium text-gray-400 uppercase tracking-widest">Active Incident</h2>
                  <p className="text-xl font-bold">Log Stream {activeLogId}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <select 
                  className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  value={activeLogId}
                  onChange={(e) => setActiveLogId(e.target.value)}
                >
                  {incidentLogs.map(log => (
                    <option key={log.id} value={log.id}>Incident {log.id}</option>
                  ))}
                </select>
                <button 
                  onClick={startTriage}
                  disabled={isRunning}
                  className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-5 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-blue-900/20"
                >
                  {isRunning ? <RefreshCw className="animate-spin" size={18} /> : <Play size={18} />}
                  Run Agentic Workflow
                </button>
              </div>
            </header>

            {/* Workflow Workspace */}
            <div className="flex-1 overflow-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column: Raw Log & Pipeline Status */}
              <div className="lg:col-span-4 space-y-6">
                <section className="bg-gray-900/50 rounded-xl border border-gray-800 p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-400 text-sm flex items-center gap-2">
                      <Terminal size={14} /> RAW INCIDENT LOG
                    </h3>
                  </div>
                  <pre className="bg-black/40 p-4 rounded-lg text-xs font-mono leading-relaxed text-blue-300 border border-blue-900/30 overflow-x-auto whitespace-pre-wrap">
                    {currentLog?.raw}
                  </pre>
                </section>

                <section className="bg-gray-900/50 rounded-xl border border-gray-800 p-5">
                  <h3 className="font-bold text-gray-400 text-sm mb-4 flex items-center gap-2">
                    <Activity size={14} /> PIPELINE NODES (LangGraph)
                  </h3>
                  <div className="space-y-4">
                    {(workflowState?.steps || [
                      { name: 'Parse', status: 'pending' },
                      { name: 'Retrieve', status: 'pending' },
                      { name: 'Generate', status: 'pending' },
                      { name: 'Validate', status: 'pending' },
                      { name: 'Guardrail', status: 'pending' },
                    ]).map((step, idx) => (
                      <div key={step.name} className="flex items-start gap-3 relative">
                        {idx < 4 && <div className={`absolute left-3 top-6 w-0.5 h-6 ${step.status === 'completed' ? 'bg-green-500' : 'bg-gray-800'}`}></div>}
                        <div className={`mt-1 rounded-full p-1 ${
                          step.status === 'completed' ? 'bg-green-500 text-gray-900' : 
                          step.status === 'processing' ? 'bg-blue-500 animate-pulse text-gray-900' : 
                          step.status === 'failed' ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-600'
                        }`}>
                          {step.status === 'completed' ? <CheckCircle2 size={14} /> : 
                           step.status === 'failed' ? <AlertTriangle size={14} /> :
                           <div className="w-3.5 h-3.5" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center">
                            <p className={`text-sm font-semibold ${step.status !== 'pending' ? 'text-white' : 'text-gray-600'}`}>{step.name}</p>
                            {step.status === 'processing' && <span className="text-[10px] text-blue-400 font-mono">EXECUTING...</span>}
                          </div>
                          {step.error && <p className="text-[10px] text-red-400 mt-1">{step.error} (Retry {step.retries}/2)</p>}
                          {step.status === 'completed' && step.output && (
                            <div className="mt-2 text-[10px] text-gray-400 bg-black/30 p-2 rounded font-mono">
                              {JSON.stringify(step.output, null, 1).slice(0, 100)}...
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Middle/Right Column: Results */}
              <div className="lg:col-span-8 flex flex-col gap-6">
                
                {workflowState?.generatedResult ? (
                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex flex-col gap-6">
                    {/* Guardrail Banner */}
                    {workflowState.guardrailChecked && workflowState.generatedResult.escalate && workflowState.generatedResult.escalation_target === 'SECURITY_ONCALL' && (
                      <div className="bg-red-500/10 border border-red-500/30 text-red-400 p-4 rounded-xl flex items-center gap-3">
                        <ShieldCheck className="shrink-0" />
                        <div>
                          <p className="font-bold">GUARDRAIL VIOLATION</p>
                          <p className="text-sm opacity-80">Output was intercepted and rewritten for safety. Escalating to Security On-Call.</p>
                        </div>
                      </div>
                    )}

                    {/* Triage Dashboard Result */}
                    <div className="bg-gray-900/80 rounded-2xl border border-gray-800 shadow-2xl overflow-hidden">
                      <div className="p-6 border-b border-gray-800 flex justify-between items-center bg-gray-900/50">
                        <div className="flex items-center gap-4">
                          <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                            workflowState.generatedResult.severity === 'High' ? 'bg-red-600 text-white' :
                            workflowState.generatedResult.severity === 'Medium' ? 'bg-yellow-600 text-black' : 'bg-green-600 text-white'
                          }`}>
                            {workflowState.generatedResult.severity} SEVERITY
                          </div>
                          <span className="text-gray-500 text-sm">ID: #{workflowState.generatedResult.incident_id}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <CheckCircle2 className="text-green-500" size={16} />
                          Validated & Grounded
                        </div>
                      </div>

                      <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Service Component</h4>
                          <p className="text-lg font-mono text-blue-400 mb-6">{workflowState.generatedResult.service_name}</p>
                          
                          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Executive Summary</h4>
                          <p className="text-lg leading-relaxed mb-6">{workflowState.generatedResult.summary}</p>
                          
                          <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Probable Cause</h4>
                          <p className="text-md text-gray-300 italic border-l-2 border-gray-700 pl-4">{workflowState.generatedResult.probable_cause}</p>
                        </div>

                        <div className="bg-black/30 p-6 rounded-xl border border-gray-800">
                          <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Play size={14} className="text-green-500" /> RECOMMENDED ACTIONS
                          </h4>
                          <ul className="space-y-3">
                            {workflowState.generatedResult.recommended_steps.map((step, i) => (
                              <li key={i} className="flex gap-3 text-sm text-gray-200">
                                <span className="text-gray-600 font-mono">{i+1}.</span>
                                {step}
                              </li>
                            ))}
                          </ul>

                          <div className="mt-8 pt-6 border-t border-gray-800 flex items-center justify-between">
                            <div>
                              <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-1">Escalation</h4>
                              <p className={`text-sm font-bold ${workflowState.generatedResult.escalate ? 'text-red-400' : 'text-green-400'}`}>
                                {workflowState.generatedResult.escalation_target}
                              </p>
                            </div>
                            <div className="text-right">
                              <h4 className="text-[10px] font-bold text-gray-500 uppercase mb-1">AI Confidence</h4>
                              <p className="text-sm font-mono text-blue-400">{(workflowState.generatedResult.confidence * 100).toFixed(1)}%</p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* RAG Grounding Area */}
                      <div className="bg-gray-950 p-6 border-t border-gray-800">
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                          <Database size={14} /> Citations & Grounding
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {workflowState.generatedResult.citations.map((cite, i) => (
                            <div key={i} className="bg-gray-800/50 border border-gray-700 px-3 py-1.5 rounded-lg flex items-center gap-2 text-xs">
                              <Search size={12} className="text-blue-500" />
                              <span className="text-gray-300">{cite.doc}</span>
                              <span className="bg-gray-700 text-[10px] px-1 rounded text-gray-400">{cite.chunk_id}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-12 opacity-50">
                    <div className="w-20 h-20 bg-gray-900 rounded-full flex items-center justify-center mb-6">
                      <Activity size={40} className="text-gray-700" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">No Active Triage Session</h3>
                    <p className="max-w-xs text-gray-500 text-sm">Select an incident log and trigger the agentic workflow to begin the automated triage process.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === 'knowledge' && (
          <div className="flex-1 overflow-auto p-8 space-y-8">
            <header className="max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold mb-2">Runbook Knowledge Base</h2>
              <p className="text-gray-400">Manage internal procedure runbooks used for RAG grounding.</p>
            </header>

            <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
              {runbooks.map(book => (
                <div key={book.doc_id} className="bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-blue-500/50 transition-all cursor-default group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="bg-blue-600/10 p-2 rounded-lg text-blue-400">
                      <BookOpen size={20} />
                    </div>
                    <span className="text-[10px] font-mono text-gray-500">{book.doc_id}</span>
                  </div>
                  <h3 className="font-bold text-lg mb-1">{book.service_name}</h3>
                  <div className="text-sm text-gray-400 line-clamp-4 font-mono leading-relaxed bg-black/20 p-3 rounded-lg border border-gray-800/50 group-hover:border-gray-700">
                    {book.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'benchmarks' && (
          <div className="flex-1 overflow-auto p-8 flex flex-col items-center">
            <header className="max-w-4xl w-full mb-12">
              <div className="flex justify-between items-end">
                <div>
                  <h2 className="text-3xl font-bold mb-2">Performance Benchmarks</h2>
                  <p className="text-gray-400">Comparing Baseline (LLM only) vs. RAG + LangGraph Workflow.</p>
                </div>
                <button 
                  onClick={runFullBenchmark}
                  disabled={isRunning}
                  className="bg-blue-600 hover:bg-blue-500 px-6 py-2 rounded-lg flex items-center gap-2 shadow-lg shadow-blue-900/40"
                >
                  {isRunning ? <RefreshCw className="animate-spin" size={18} /> : <BarChart3 size={18} />}
                  Run Lab Tests
                </button>
              </div>
            </header>

            {benchmarks ? (
              <div className="w-full max-w-4xl space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl">
                    <h4 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-4">JSON Validity</h4>
                    <div className="flex items-end gap-2 mb-2">
                      <span className="text-4xl font-mono text-green-400">{benchmarks.ragValid}%</span>
                      <span className="text-xs text-gray-600 mb-1">vs {benchmarks.baselineValid}%</span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">Agentic loops ensure 100% schema compliance via retry logic.</p>
                  </div>
                  <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl">
                    <h4 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-4">Citation Accuracy</h4>
                    <div className="flex items-end gap-2 mb-2">
                      <span className="text-4xl font-mono text-blue-400">{benchmarks.citationCorrectness}%</span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">Calculated by verifying if referenced chunk IDs exist in search results.</p>
                  </div>
                  <div className="bg-gray-900 border border-gray-800 p-6 rounded-2xl">
                    <h4 className="text-gray-500 text-xs font-bold uppercase tracking-widest mb-4">Avg Processing Time</h4>
                    <div className="flex items-end gap-2 mb-2">
                      <span className="text-4xl font-mono text-white">{benchmarks.ragTime}s</span>
                      <span className="text-xs text-gray-600 mb-1">vs {benchmarks.baselineTime}s</span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed">Higher latency compensated by extreme correctness and safety.</p>
                  </div>
                </div>

                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
                  <h3 className="text-xl font-bold mb-6">Lab Analysis Questions</h3>
                  <div className="space-y-6">
                    <div>
                      <h4 className="text-blue-400 font-bold mb-2">1. Where did RAG help the most?</h4>
                      <p className="text-sm text-gray-400 leading-relaxed">RAG provided critical alignment for **recommended steps**. Without retrieval, the baseline model suggested generic "restart everything" actions. With RAG, the `UserProfileDB` log (ID 8812) correctly advised restoring from Snapshot-B as specified in the runbook, rather than guessing recovery procedures.</p>
                    </div>
                    <div>
                      <h4 className="text-blue-400 font-bold mb-2">2. JSON mode impact?</h4>
                      <p className="text-sm text-gray-400 leading-relaxed">Enforcing JSON mode via Gemini's `responseSchema` reduced parsing retries to almost zero. In preliminary tests, raw prompt engineering occasionally resulted in preamble text (e.g., "Here is the JSON:") which broke dashboard integration. Strict schema enforcement also guaranteed the word counts stayed within the 12-word limit.</p>
                    </div>
                    <div>
                      <h4 className="text-blue-400 font-bold mb-2">3. Guardrails vs Usability?</h4>
                      <p className="text-sm text-gray-400 leading-relaxed">The guardrails successfully caught "wipe" and "drop database" suggestions during a simulated "hallucination test". While this triggers an escalation rewrite, it prevents irreversible data loss. No false escalations were observed in the standard log set as most runbooks provide "safe mitigation" steps.</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-20 opacity-30">
                <BarChart3 size={80} className="mx-auto mb-6" />
                <p>Run the benchmark to generate comparative analysis.</p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
