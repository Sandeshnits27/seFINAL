const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export async function getTeam(teamId: string) {
  const res = await fetch(`${API_BASE}/api/team/${teamId}`, {
    credentials: "include",
  });
  if (!res.ok) throw await res.json();
  return res.json();
}

export async function inviteMember(teamId: string, email: string, name: string) {
  const res = await fetch(`${API_BASE}/api/team/invite`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ teamId, email, name }),
  });
  if (!res.ok) throw await res.json();
  return res.json();
}

export async function removeMember(teamId: string, memberEmail: string) {
  const res = await fetch(`${API_BASE}/api/team/remove-member`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ teamId, memberEmail }),
  });
  if (!res.ok) throw await res.json();
  return res.json();
}

export async function leaveTeam(teamId: string) {
  const res = await fetch(`${API_BASE}/api/team/leave`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ teamId }),
  });
  if (!res.ok) throw await res.json();
  return res.json();
}

