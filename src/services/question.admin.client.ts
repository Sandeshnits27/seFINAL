const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

// ===== MCQ Management =====

export async function createMCQ(mcqData: any) {
  const res = await fetch(`${API_BASE}/admin/mcq`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(mcqData),
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || "Failed to create MCQ" };
  return res.json();
}

export async function getAllMCQs(round?: string) {
  const url = round ? `${API_BASE}/admin/mcqs?round=${round}` : `${API_BASE}/admin/mcqs`;
  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
  });
  if (!res.ok) throw { error: `HTTP ${res.status}` };
  return res.json();
}

export async function updateMCQ(mcqId: string, updates: any) {
  const res = await fetch(`${API_BASE}/admin/mcq/${mcqId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || "Failed to update MCQ" };
  return res.json();
}

export async function deleteMCQ(mcqId: string) {
  const res = await fetch(`${API_BASE}/admin/mcq/${mcqId}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || "Failed to delete MCQ" };
  return res.json();
}

// ===== Coding Question Management =====

export async function createCodingQuestion(data: any) {
  const res = await fetch(`${API_BASE}/admin/coding-question`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || "Failed to create coding question" };
  return res.json();
}

export async function getAllCodingQuestions(round?: string) {
  const url = round
    ? `${API_BASE}/admin/coding-questions?round=${round}`
    : `${API_BASE}/admin/coding-questions`;
  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
  });
  if (!res.ok) throw { error: `HTTP ${res.status}` };
  return res.json();
}

export async function updateCodingQuestion(questionId: string, updates: any) {
  const res = await fetch(`${API_BASE}/admin/coding-question/${questionId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || "Failed to update coding question" };
  return res.json();
}

export async function deleteCodingQuestion(questionId: string) {
  const res = await fetch(`${API_BASE}/admin/coding-question/${questionId}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) throw { error: (await res.json())?.error || "Failed to delete coding question" };
  return res.json();
}

// ===== Round Scores =====

export async function getRoundScores(round?: string, teamId?: string, page = 1) {
  let url = `${API_BASE}/admin/round-scores?page=${page}`;
  if (round) url += `&round=${round}`;
  if (teamId) url += `&teamId=${teamId}`;

  const res = await fetch(url, {
    method: "GET",
    credentials: "include",
  });
  if (!res.ok) throw { error: `HTTP ${res.status}` };
  return res.json();
}
