import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { X, Plus, Trash2, Users, LogOut } from "lucide-react";
import { sendInvite } from "../services/invite.client";
import * as teamClient from "../services/team.client";

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [inviteEmail, setInviteEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  if (!user) return null;

  const teamSize = user.team?.members?.length ?? 0;
  const maxMembers = 5;
  const canAddMore = teamSize < maxMembers;
  
  // Check if user has a team and is the leader
  const isTeamLeader = user.team && user.team.leader ? user.team.leader === user._id : false;

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail || !user.team?._id) return;

    setLoading(true);
    setMessage("");
    try {
      await sendInvite(user.team._id, inviteEmail);
      setMessage("Invite sent successfully!");
      setInviteEmail("");
      setTimeout(() => setMessage(""), 3000);
    } catch (err: any) {
      setMessage(err.error || "Failed to send invite");
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveTeam = async () => {
    if (!confirm("Leave the team? You will no longer be part of this team.")) return;

    try {
      await teamClient.leaveTeam(user.team._id);
      alert("You have left the team");
      onClose();
      window.location.reload();
    } catch (err: any) {
      console.error(err);
      alert(err?.error || "Failed to leave team");
    }
  };

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`}>
      <div
        className={`absolute inset-0 bg-black/30 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <aside
        className={`fixed right-0 top-0 h-full w-96 bg-white shadow-2xl transform transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}>
        <div className="p-6 flex flex-col h-full overflow-auto">
          {/* Header */}
          <div className="flex items-start justify-between mb-6 pb-4 border-b">
            <div>
              <h3 className="text-2xl font-bold text-gray-900">{user.name}</h3>
              <p className="text-sm text-gray-500 mt-1">{user.email}</p>
              {isTeamLeader && <p className="text-xs text-blue-600 font-semibold mt-1">👑 Team Leader</p>}
            </div>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X size={24} />
            </button>
          </div>

          {/* Team Section */}
          {user.team ? (
            <>
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Team</h4>
                <div className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-lg">
                  <div className="text-lg font-bold text-blue-900">{user.team.name}</div>
                  <div className="text-sm text-blue-700 mt-2">
                    Members: <span className="font-semibold">{teamSize}/{maxMembers}</span>
                  </div>
                  <div className="mt-3 w-full bg-blue-200 rounded-full h-2">
                    <div 
                      style={{ width: `${(teamSize / maxMembers) * 100}%` }} 
                      className="bg-blue-600 h-2 rounded-full transition-all"
                    />
                  </div>
                  <div className="text-xs text-blue-600 mt-2">
                    Progress: {user.team.progress ?? 0}%
                  </div>
                </div>
              </div>

              {/* Team Members Section */}
              <div className="mb-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-3">Members</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {(user.team.members || []).map((m: any, idx: number) => (
                    <div key={`${m.email}-${idx}`} className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{m.name}</div>
                          <div className="text-xs text-gray-500">{m.email}</div>
                        </div>
                        {m.user?.toString() === user._id && <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">You</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Team Management Button */}
              {isTeamLeader && (
                <div className="mb-6 pb-6 border-b">
                  <button
                    onClick={() => { navigate('/team'); onClose(); }}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition"
                  >
                    <Users size={18} />
                    Manage Team
                  </button>
                </div>
              )}

              {/* Leave Team Button - Only for non-leaders */}
              {!isTeamLeader && (
                <div className="mb-6 pb-6 border-b">
                  <button
                    onClick={handleLeaveTeam}
                    className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2 rounded-lg transition"
                  >
                    <LogOut size={18} />
                    Leave Team
                  </button>
                </div>
              )}

              {/* Send Invite Section - Only for Team Leader */}
              {isTeamLeader && canAddMore && (
                <div className="mb-6 pb-6 border-b">
                  <h4 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
                    <Plus size={20} className="text-green-600" />
                    Invite Member
                  </h4>
                  <form onSubmit={handleInvite} className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email (must be signed up)</label>
                      <input
                        type="email"
                        placeholder="user@example.com"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                        required
                      />
                    </div>
                    {message && (
                      <div className={`text-sm p-2 rounded ${message.includes("successfully") ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                        {message}
                      </div>
                    )}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-medium py-2 rounded-lg transition disabled:opacity-50"
                    >
                      {loading ? "Sending..." : `Send Invite (${teamSize}/${maxMembers})`}
                    </button>
                  </form>
                </div>
              )}

              {!isTeamLeader && (
                <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    ℹ️ Only team leader can invite members
                  </p>
                </div>
              )}

              {!canAddMore && (
                <div className="mb-6 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    ⚠️ Team is at maximum capacity ({maxMembers} members)
                  </p>
                </div>
              )}
            </>
          ) : (
            <div className="mb-6 p-4 bg-gray-100 border border-gray-300 rounded-lg">
              <p className="text-sm text-gray-700">
                ℹ️ You haven't created or joined a team yet
              </p>
            </div>
          )}

          {/* Logout Button */}
          <div className="mt-auto pt-6 border-t">
            <button
              onClick={async () => {
                await logout();
                onClose();
              }}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded-lg transition flex items-center justify-center gap-2"
            >
              <X size={18} />
              Logout
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}