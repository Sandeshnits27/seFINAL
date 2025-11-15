const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

export async function getMCQs(round: string) {
  // Use participation endpoint which returns both MCQs and coding questions
  // This works for all authenticated users
  const res = await fetch(`${API_BASE}/participation/questions/${round}`, {
    method: "GET",
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || `HTTP ${res.status}` };
  return res.json();
}

export async function getCodingQuestions(round: string) {
  // Coding questions are available only to authenticated team participants
  // Use same participation endpoint which returns { mcqs, coding }
  const res = await fetch(`${API_BASE}/participation/questions/${round}`, {
    method: "GET",
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || `HTTP ${res.status}` };
  return res.json();
}

export async function startRound(round: string) {
  const res = await fetch(`${API_BASE}/participation/assessment/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ round }),
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || "Failed to start round" };
  return res.json();
}

export async function submitMCQAnswers(round: string, answers: Record<string, string>) {
  const res = await fetch(`${API_BASE}/participation/assessment/mcq-answers`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ round, answers }),
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || "Failed to submit MCQ answers" };
  return res.json();
}

export async function submitCodingAnswer(
  round: string,
  questionId: string,
  code: string,
  language: string,
  testsPassed: number,
  testsFailed: number
) {
  const res = await fetch(`${API_BASE}/participation/assessment/coding-answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      round,
      questionId,
      code,
      language,
      testsPassed,
      testsFailed,
    }),
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || "Failed to submit coding answer" };
  return res.json();
}

export async function submitRound(round: string) {
  const res = await fetch(`${API_BASE}/participation/assessment/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ round }),
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || "Failed to submit round" };
  return res.json();
}

export async function getUserRoundScore(round: string) {
  const res = await fetch(`${API_BASE}/participation/assessment/score/${round}`, {
    method: "GET",
    credentials: "include",
  });
  if (!res.ok) throw { error: `HTTP ${res.status}` };
  return res.json();
}

export async function getTeamRoundScores(round: string) {
  const res = await fetch(`${API_BASE}/participation/assessment/team-scores/${round}`, {
    method: "GET",
    credentials: "include",
  });
  if (!res.ok) throw { error: `HTTP ${res.status}` };
  return res.json();
}
