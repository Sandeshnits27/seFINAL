const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function submitRound2(data: { problemStatement?: string; pptBase64?: string; pptName?: string }) {
  const res = await fetch(`${API_BASE}/api/submissions/round2`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(data),
  });
  if (!res.ok) throw await res.json();
  return res.json();
}

export async function getTeamRound2() {
  const res = await fetch(`${API_BASE}/api/submissions/round2/myteam`, {
    credentials: "include",
  });
  if (!res.ok) throw await res.json();
  return res.json();
}
export async function getQuestions(round: string) {
  const res = await fetch(`${API_BASE}/api/questions/${encodeURIComponent(round)}`, { credentials: "include" });
  if (!res.ok) throw new Error("Failed to fetch questions");
  return res.json();
}

export async function submitSubmission(payload: any) {
  const res = await fetch(`${API_BASE}/api/submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Failed to submit");
  }
  return res.json();
}