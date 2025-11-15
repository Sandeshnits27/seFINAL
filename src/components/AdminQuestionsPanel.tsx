import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { Navbar } from "./Navbar";
import * as adminClient from "../services/question.admin.client";
import { Plus, Edit2, Trash2, Eye } from "lucide-react";

export function AdminQuestionsPanel() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState<"mcq" | "coding" | "scores">("mcq");
  const [mcqs, setMcqs] = useState<any[]>([]);
  const [codingQuestions, setCodingQuestions] = useState<any[]>([]);
  const [scores, setScores] = useState<any[]>([]);
  const [teamAggregates, setTeamAggregates] = useState<any[]>([]);
  const [aggSortBy, setAggSortBy] = useState<"avgNormalized" | "totalRaw" | "submittedCount">("avgNormalized");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [showMCQForm, setShowMCQForm] = useState(false);
  const [mcqForm, setMcqForm] = useState({
    round: "round1",
    questionNumber: 1,
    question: "",
    options: [
      { id: "A", text: "" },
      { id: "B", text: "" },
      { id: "C", text: "" },
      { id: "D", text: "" },
    ],
    correctAnswer: "A",
    marks: 1,
    difficulty: "medium",
  });

  const [selectedRound, setSelectedRound] = useState("round1");

  useEffect(() => {
    if (!user) navigate("/login");
    else loadData();
  }, [user, selectedRound]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      if (tab === "mcq") {
        const res = await adminClient.getAllMCQs(selectedRound);
        setMcqs(res.mcqs || []);
      } else if (tab === "coding") {
        const res = await adminClient.getAllCodingQuestions(selectedRound);
        setCodingQuestions(res.questions || []);
      } else if (tab === "scores") {
        const res = await adminClient.getRoundScores(selectedRound);
        const fetched = res.scores || [];
        setScores(fetched);

        // compute per-team aggregates (sum raw total, sum normalized, avg normalized)
        const groups: Record<string, any> = {};
        for (const s of fetched) {
          const tid = s.teamId?._id || "_no_team";
          if (!groups[tid]) {
            groups[tid] = { teamId: tid, name: s.teamId?.name || "N/A", totalRaw: 0, sumNormalized: 0, count: 0, submittedCount: 0 };
          }
          groups[tid].totalRaw += (s.totalScore || 0);
          groups[tid].sumNormalized += (s.normalizedScore || 0);
          groups[tid].count += 1;
          if (s.status === "submitted") groups[tid].submittedCount += 1;
        }
        const agg = Object.values(groups).map((g: any) => ({
          ...g,
          avgNormalized: g.count ? Math.round((g.sumNormalized / g.count) * 100) / 100 : 0,
        }));
        setTeamAggregates(agg);
      }
    } catch (err: any) {
      setError(err?.error || "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMCQ = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminClient.createMCQ(mcqForm);
      alert("MCQ created successfully!");
      setShowMCQForm(false);
      loadData();
    } catch (err: any) {
      setError(err?.error || "Failed to create MCQ");
    }
  };

  const handleDeleteMCQ = async (mcqId: string) => {
    if (!confirm("Delete this MCQ?")) return;
    try {
      await adminClient.deleteMCQ(mcqId);
      loadData();
    } catch (err: any) {
      setError(err?.error || "Failed to delete MCQ");
    }
  };

  const handleDeleteCodingQuestion = async (qId: string) => {
    if (!confirm("Delete this coding question?")) return;
    try {
      await adminClient.deleteCodingQuestion(qId);
      loadData();
    } catch (err: any) {
      setError(err?.error || "Failed to delete coding question");
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <Navbar />
      <div className="pt-20 px-4 md:px-8 py-8 max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Questions & Scores Management</h1>

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-slate-700">
          <button
            onClick={() => {
              setTab("mcq");
              loadData();
            }}
            className={`px-4 py-2 font-semibold transition ${
              tab === "mcq" ? "text-blue-400 border-b-2 border-blue-400" : "text-slate-400 hover:text-white"
            }`}
          >
            MCQ Questions
          </button>
          <button
            onClick={() => {
              setTab("coding");
              loadData();
            }}
            className={`px-4 py-2 font-semibold transition ${
              tab === "coding" ? "text-blue-400 border-b-2 border-blue-400" : "text-slate-400 hover:text-white"
            }`}
          >
            Coding Questions
          </button>
          <button
            onClick={() => {
              setTab("scores");
              loadData();
            }}
            className={`px-4 py-2 font-semibold transition ${
              tab === "scores" ? "text-blue-400 border-b-2 border-blue-400" : "text-slate-400 hover:text-white"
            }`}
          >
            Scores & Results
          </button>
        </div>

        {/* Round Filter */}
        <div className="mb-6 flex gap-4">
          <select
            value={selectedRound}
            onChange={(e) => setSelectedRound(e.target.value)}
            className="px-4 py-2 bg-slate-800 rounded text-white"
          >
            <option value="round1">Round 1</option>
            <option value="round2">Round 2</option>
          </select>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-500 rounded-lg text-red-200">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto"></div>
            <p className="text-slate-400 mt-4">Loading...</p>
          </div>
        ) : tab === "mcq" ? (
          <div>
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-2xl font-bold">MCQ Questions ({mcqs.length})</h2>
              <button
                onClick={() => setShowMCQForm(!showMCQForm)}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold transition"
              >
                <Plus size={18} />
                Add MCQ
              </button>
            </div>

            {showMCQForm && (
              <form
                onSubmit={handleCreateMCQ}
                className="bg-slate-800 p-6 rounded-lg mb-6 border border-slate-700"
              >
                <div className="space-y-4">
                  <input
                    type="text"
                    placeholder="Question"
                    value={mcqForm.question}
                    onChange={(e) => setMcqForm({ ...mcqForm, question: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-700 rounded text-white"
                    required
                  />

                  {mcqForm.options.map((opt, idx) => (
                    <div key={opt.id} className="flex gap-2">
                      <span className="px-3 py-2 bg-slate-700 rounded text-white font-semibold w-12 text-center">
                        {opt.id}
                      </span>
                      <input
                        type="text"
                        placeholder={`Option ${opt.id}`}
                        value={opt.text}
                        onChange={(e) => {
                          const newOpts = [...mcqForm.options];
                          newOpts[idx].text = e.target.value;
                          setMcqForm({ ...mcqForm, options: newOpts });
                        }}
                        className="flex-1 px-3 py-2 bg-slate-700 rounded text-white"
                        required
                      />
                    </div>
                  ))}

                  <div className="flex gap-4">
                    <select
                      value={mcqForm.correctAnswer}
                      onChange={(e) => setMcqForm({ ...mcqForm, correctAnswer: e.target.value })}
                      className="flex-1 px-3 py-2 bg-slate-700 rounded text-white"
                    >
                      <option value="A">Correct: A</option>
                      <option value="B">Correct: B</option>
                      <option value="C">Correct: C</option>
                      <option value="D">Correct: D</option>
                    </select>

                    <input
                      type="number"
                      placeholder="Marks"
                      value={mcqForm.marks}
                      onChange={(e) => setMcqForm({ ...mcqForm, marks: parseInt(e.target.value) })}
                      className="px-3 py-2 bg-slate-700 rounded text-white w-20"
                    />

                    <select
                      value={mcqForm.difficulty}
                      onChange={(e) => setMcqForm({ ...mcqForm, difficulty: e.target.value })}
                      className="px-3 py-2 bg-slate-700 rounded text-white"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg font-semibold"
                    >
                      Create MCQ
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowMCQForm(false)}
                      className="flex-1 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded-lg font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {mcqs.map((mcq) => (
                <div key={mcq._id} className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">
                        Q{mcq.questionNumber}: {mcq.question}
                      </p>
                      <div className="mt-2 space-y-1 text-sm text-slate-400">
                        {mcq.options.map((opt: any) => (
                          <p key={opt.id}>
                            <span className="font-semibold">{opt.id}:</span> {opt.text}
                            {opt.id === mcq.correctAnswer && <span className="text-green-400"> ✓</span>}
                          </p>
                        ))}
                      </div>
                      <p className="mt-2 text-xs text-slate-400">
                        Marks: {mcq.marks} | Difficulty: {mcq.difficulty}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteMCQ(mcq._id)}
                      className="text-red-400 hover:text-red-300 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : tab === "coding" ? (
          <div>
            <h2 className="text-2xl font-bold mb-6">Coding Questions ({codingQuestions.length})</h2>
            <div className="space-y-4">
              {codingQuestions.map((cq) => (
                <div key={cq._id} className="bg-slate-800 p-4 rounded-lg border border-slate-700">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-semibold text-lg">
                        Q{cq.questionNumber}: {cq.title}
                      </p>
                      <p className="text-sm text-slate-400 mt-1">{cq.description.substring(0, 100)}...</p>
                      <div className="mt-2 flex gap-4 text-xs text-slate-400">
                        <span>Marks: {cq.marks}</span>
                        <span>Difficulty: {cq.difficulty}</span>
                        <span>Test Cases: {cq.testCases.length}</span>
                        <span>Languages: {cq.languages.join(", ")}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteCodingQuestion(cq._id)}
                      className="text-red-400 hover:text-red-300 transition"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-2xl font-bold mb-6">Round Scores ({scores.length})</h2>
                {teamAggregates.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold">Team Aggregates</h3>
                      <div className="flex items-center gap-2">
                        <label className="text-sm text-slate-400">Sort by:</label>
                        <select
                          value={aggSortBy}
                          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setAggSortBy(e.target.value as any)}
                          className="px-3 py-1 bg-slate-800 rounded text-white text-sm"
                        >
                          <option value="avgNormalized">Avg (10-pt)</option>
                          <option value="totalRaw">Raw Total</option>
                          <option value="submittedCount">Submitted</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      {teamAggregates.slice()
                        .sort((a, b) => {
                          if (aggSortBy === "avgNormalized") return (b.avgNormalized || 0) - (a.avgNormalized || 0);
                          if (aggSortBy === "totalRaw") return (b.totalRaw || 0) - (a.totalRaw || 0);
                          return (b.submittedCount || 0) - (a.submittedCount || 0);
                        })
                        .map((t) => (
                          <div key={t.teamId} className="bg-slate-800 p-3 rounded border border-slate-700">
                            <p className="font-semibold">{t.name}</p>
                            <p className="text-sm text-slate-400">Members: {t.count}</p>
                            <p className="text-sm">Raw Total: <span className="font-semibold">{t.totalRaw}</span></p>
                            <p className="text-sm">Avg (10-pt): <span className="font-semibold">{t.avgNormalized}</span></p>
                            <p className="text-sm text-slate-400">Submitted: {t.submittedCount}</p>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-800 border-b border-slate-700">
                  <tr>
                    <th className="px-4 py-3 text-left">User</th>
                    <th className="px-4 py-3 text-left">Team</th>
                    <th className="px-4 py-3 text-center">MCQ Score</th>
                    <th className="px-4 py-3 text-center">Coding Score</th>
                    <th className="px-4 py-3 text-center">Total Score</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {scores.map((score) => (
                    <tr key={score._id} className="border-b border-slate-700 hover:bg-slate-800/50">
                      <td className="px-4 py-3">
                        <div>
                          <p className="font-semibold">{score.userId.name}</p>
                          <p className="text-xs text-slate-400">{score.userId.email}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">{score.teamId?.name || "N/A"}</td>
                      <td className="px-4 py-3 text-center">
                        <span className="bg-blue-900/30 px-2 py-1 rounded text-sm">{score.mcqScore || 0}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="bg-green-900/30 px-2 py-1 rounded text-sm">{score.codingScore || 0}</span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="bg-yellow-900/30 px-2 py-1 rounded text-sm font-semibold">
                          {score.totalScore || 0}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            score.status === "submitted"
                              ? "bg-green-900/30 text-green-300"
                              : "bg-yellow-900/30 text-yellow-300"
                          }`}
                        >
                          {score.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
