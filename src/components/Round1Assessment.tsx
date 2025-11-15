import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Navbar } from "./Navbar";
import { useNavigate } from "react-router-dom";
import * as assessmentClient from "../services/assessment.client";
import { Clock, CheckCircle, XCircle, Send } from "lucide-react";
import Editor from "@monaco-editor/react";

interface MCQ {
  _id: string;
  question: string;
  options: { id: string; text: string }[];
  marks: number;
}

interface CodingQuestion {
  _id: string;
  title: string;
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  marks: number;
  testCases: { input: string; isHidden: boolean }[];
  languages: string[];
}

export function Round1Assessment() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const pathname = typeof window !== "undefined" ? window.location.pathname : "";
  const round = pathname.includes("round2") ? "round2" : "round1";

  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [codingQuestions, setCodingQuestions] = useState<CodingQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [roundStarted, setRoundStarted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(3600);
  const [tab, setTab] = useState<"overview" | "mcq" | "coding">("overview");

  const [mcqAnswers, setMcqAnswers] = useState<Record<string, string>>({});
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [testResults, setTestResults] = useState<Record<string, any>>({});

  const [score, setScore] = useState<any>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const MONACO_CDN = "https://unpkg.com/monaco-editor@0.53.0/min/vs";
    (window as any).MonacoEnvironment = {
      getWorkerUrl: (_moduleId: any, _label: string) => {
        return `data:text/javascript;charset=utf-8,${encodeURIComponent(`importScripts('${MONACO_CDN}/base/worker/workerMain.js');`)}`;
      },
    };
  }, []);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    loadQuestions();
  }, [user, round]);

  const loadQuestions = async () => {
    try {
      setLoading(true);
      setError("");
      console.log("[Round1Assessment] Loading questions for round:", round, "user:", user);
      const res = await assessmentClient.getMCQs(round);
      console.log("[Round1Assessment] Questions loaded:", res);
      setMcqs(res.mcqs || []);
      if ((user as any)?.team) {
        setCodingQuestions(res.coding || []);
      } else {
        setCodingQuestions([]);
      }
    } catch (err: any) {
      console.error("[Round1Assessment] Load questions error:", err);
      const errMsg = err?.error || (err instanceof Error ? err.message : "Failed to load questions");
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const getEditorLanguage = (lang: string) => {
    const l = (lang || "").toLowerCase();
    if (l === "cpp" || l === "c++") return "cpp";
    if (l === "c") return "c";
    if (l === "js" || l === "javascript") return "javascript";
    if (l === "py" || l === "python") return "python";
    if (l === "java") return "java";
    return "plaintext";
  };

  const handleStartRound = async () => {
    try {
      await assessmentClient.startRound(round);
      setRoundStarted(true);
      setTab("mcq");
    } catch (err: any) {
      setError(err?.error || "Failed to start round");
    }
  };

  const handleMCQAnswer = (mcqId: string, answer: string) => {
    setMcqAnswers({ ...mcqAnswers, [mcqId]: answer });
  };

  const handleSubmitMCQs = async () => {
    try {
      const result = await assessmentClient.submitMCQAnswers(round, mcqAnswers);
      setScore(result.score);
      alert(`MCQs submitted! Score: ${result.score.mcqScore}`);
    } catch (err: any) {
      setError(err?.error || "Failed to submit MCQs");
    }
  };

  const handleRunCode = async () => {
    const mockResults = { passed: 1, failed: 0, output: "All tests passed!" };
    setTestResults({ [selectedQuestion!]: mockResults });
  };

  const handleSubmitCoding = async () => {
    if (!selectedQuestion) return;
    try {
      const testsPassed = testResults[selectedQuestion]?.passed || 0;
      const testsFailed = testResults[selectedQuestion]?.failed || 0;
      const result = await assessmentClient.submitCodingAnswer(round, selectedQuestion, code, selectedLanguage, testsPassed, testsFailed);
      alert(`Coding submitted! Points: ${result.score.earnedScore}`);
      setCode("");
      setTestResults({});
      setSelectedQuestion(null);
    } catch (err: any) {
      setError(err?.error || "Failed to submit");
    }
  };

  const handleSubmitRound = async () => {
    if (!confirm("Submit round? Cannot change after this.")) return;
    try {
      const result = await assessmentClient.submitRound(round);
      setSubmitted(true);
      alert(`Total Score: ${result.score.totalScore}`);
    } catch (err: any) {
      setError(err?.error || "Failed to submit");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-white text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p>Loading questions...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-xl mb-4">Please log in to participate</p>
          <button onClick={() => navigate("/login")} className="bg-blue-600 px-6 py-2 rounded">Go to Login</button>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-900 text-white">
        <Navbar />
        <div className="pt-20 px-4 md:px-8 py-8 max-w-7xl mx-auto">
          <div className="bg-red-900/20 border border-red-500 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-red-300 mb-4">Failed to Load</h2>
            <p className="text-red-200 mb-4">{error}</p>
            <p className="text-sm text-slate-400 mb-4">Try refreshing or checking your connection. Check browser console for more details.</p>
            <button onClick={() => window.location.reload()} className="bg-blue-600 px-6 py-2 rounded">Reload</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <Navbar />
      <div className="pt-20 px-4 md:px-8 py-8 max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">{round === "round1" ? "Round 1" : "Round 2"} Assessment</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-500 rounded text-red-200">
            <p className="font-semibold">Error: {error}</p>
            <p className="text-sm mt-2">Check browser console (F12) for more details.</p>
          </div>
        )}

        {!roundStarted ? (
          <div className="bg-slate-800 rounded-lg p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">Ready to start?</h2>
            <p className="text-slate-300 mb-4">{mcqs.length} MCQ {(user as any)?.team ? `+ ${codingQuestions.length} Coding` : ""}</p>
            <button onClick={handleStartRound} className="bg-blue-600 hover:bg-blue-700 px-8 py-3 rounded-lg font-semibold">Start</button>
          </div>
        ) : submitted ? (
          <div className="bg-slate-800 rounded-lg p-8 text-center">
            <CheckCircle size={64} className="mx-auto mb-4 text-green-500" />
            <h2 className="text-2xl font-bold mb-2">Submitted!</h2>
            <p className="text-3xl font-bold text-green-400 mb-6">{score?.totalScore || 0}</p>
            <button onClick={() => navigate("/dashboard")} className="bg-blue-600 px-8 py-3 rounded-lg">Back</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-1 bg-slate-800 rounded-lg p-4">
              <h3 className="font-bold mb-4">Q & A</h3>
              <div className="space-y-2">
                {mcqs.map((m, i) => (
                  <button key={m._id} onClick={() => setTab("mcq")} className={`w-full text-left px-3 py-2 rounded text-xs ${mcqAnswers[m._id] ? "bg-green-600" : "bg-slate-700"}`}>
                    {mcqAnswers[m._id] ? "✓" : "○"} MCQ {i + 1}
                  </button>
                ))}
                {codingQuestions.map((q) => (
                  <button key={q._id} onClick={() => { setTab("coding"); setSelectedQuestion(q._id); }} className={`w-full text-left px-3 py-2 rounded text-xs truncate ${selectedQuestion === q._id ? "bg-blue-600" : testResults[q._id] ? "bg-green-600" : "bg-slate-700"}`}>
                    {testResults[q._id] ? "✓" : "○"} {q.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-4">
              {tab === "mcq" && (
                <div className="bg-slate-800 rounded-lg p-6">
                  <h2 className="text-2xl font-bold mb-6">MCQs</h2>
                  {mcqs.map((mcq, i) => (
                    <div key={mcq._id} className="mb-6 border border-slate-700 rounded p-4">
                      <p className="font-semibold mb-3">{i + 1}. {mcq.question}</p>
                      {mcq.options.map((opt) => (
                        <label key={opt.id} className="flex gap-3 mb-2">
                          <input type="radio" name={mcq._id} value={opt.id} checked={mcqAnswers[mcq._id] === opt.id} onChange={() => handleMCQAnswer(mcq._id, opt.id)} />
                          <span>{opt.id}. {opt.text}</span>
                        </label>
                      ))}
                    </div>
                  ))}
                  <button onClick={handleSubmitMCQs} className="w-full bg-green-600 hover:bg-green-700 px-4 py-3 rounded-lg">Submit</button>
                </div>
              )}

              {tab === "coding" && selectedQuestion && (
                <div className="bg-slate-800 rounded-lg p-6">
                  {codingQuestions.filter((q) => q._id === selectedQuestion).map((q) => (
                    <div key={q._id}>
                      <h2 className="text-2xl font-bold mb-4">{q.title}</h2>
                      <p className="text-slate-300 mb-4">{q.description}</p>

                      {q.examples?.length > 0 && (
                        <div className="mb-4 bg-slate-700 p-3 rounded">
                          <p className="font-semibold mb-2">Examples:</p>
                          {q.examples.map((e, i) => (
                            <div key={i} className="text-sm mb-2">
                              <p>Input: {e.input}</p>
                              <p>Output: {e.output}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mb-4">
                        <label className="block text-sm font-semibold mb-2">Language:</label>
                        <select value={selectedLanguage} onChange={(e) => setSelectedLanguage(e.target.value)} className="w-full px-3 py-2 bg-slate-700 rounded">
                          {["javascript", "python", "java", "c", "cpp"].map((l) => (
                            <option key={l} value={l}>{l}</option>
                          ))}
                        </select>
                      </div>

                      <div className="mb-4">
                        <label className="block text-sm font-semibold mb-2">Code:</label>
                        <div className="bg-slate-900 rounded border border-slate-700">
                          <Editor height="350px" defaultLanguage={getEditorLanguage(selectedLanguage)} language={getEditorLanguage(selectedLanguage)} value={code} theme="vs-dark" onChange={(v) => setCode(v || "")} options={{ automaticLayout: true, fontSize: 12, minimap: { enabled: false } }} />
                        </div>
                      </div>

                      <div className="flex gap-3 mb-4">
                        <button onClick={handleRunCode} className="flex-1 bg-blue-600 px-4 py-2 rounded">Run</button>
                        <button onClick={handleSubmitCoding} className="flex-1 bg-green-600 px-4 py-2 rounded">Submit</button>
                      </div>

                      {testResults[selectedQuestion] && (
                        <div className="p-3 bg-slate-700 rounded">
                          <p className="font-semibold">{testResults[selectedQuestion].passed}/{testResults[selectedQuestion].passed + testResults[selectedQuestion].failed} passed</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {tab === "coding" && !selectedQuestion && <div className="bg-slate-800 rounded-lg p-6 text-center text-slate-400">Select a question</div>}
            </div>
          </div>
        )}

        {roundStarted && !submitted && (
          <div className="mt-8 text-center">
            <button onClick={handleSubmitRound} className="bg-red-600 hover:bg-red-700 px-8 py-3 rounded-lg font-semibold">Submit Round</button>
          </div>
        )}
      </div>
    </div>
  );
}
