import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Navbar } from "../components/Navbar";
import { Trash2, Users, AlertCircle, LogOut } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import * as teamClient from "../services/team.client";

export default function TeamManagement() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [team, setTeam] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    loadTeam();
  }, []);

  const loadTeam = async () => {
    setLoading(true);
    setError("");
    try {
      if (!user?.team?._id) {
        setError("You are not part of a team");
        return;
      }
      const resp = await teamClient.getTeam(user.team._id);
      setTeam(resp.team);
    } catch (err: any) {
      console.error(err);
      setError(err?.error || "Failed to load team");
    } finally {
      setLoading(false);
    }
  };

  const isLeader = () => {
    if (!user || !team) return false;
    return String(team.leader) === String(user._id);
  };

  const handleRemoveMember = async (memberEmail: string, memberName: string) => {
    if (!confirm(`Remove ${memberName} (${memberEmail}) from the team?`)) return;

    try {
      await teamClient.removeMember(user.team._id, memberEmail);
      alert(`${memberName} has been removed from the team`);
      loadTeam();
    } catch (err: any) {
      console.error(err);
      alert(err?.error || "Failed to remove member");
    }
  };

  const handleLeaveTeam = async () => {
    if (!confirm("Leave the team? You will no longer be part of this team.")) return;

    try {
      await teamClient.leaveTeam(user.team._id);
      alert("You have left the team");
      navigate("/dashboard");
    } catch (err: any) {
      console.error(err);
      alert(err?.error || "Failed to leave team");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Navbar />
      <div className="pt-20 px-4 md:px-8 py-8 max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Team Management</h1>
          <p className="text-slate-400">Manage your team and members</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-8 p-4 bg-red-900/20 border border-red-500 rounded-xl flex items-start gap-3">
            <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-red-200 font-semibold">Error</p>
              <p className="text-red-300 text-sm">{error}</p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
            <p className="text-slate-400 mt-4">Loading team...</p>
          </div>
        ) : team ? (
          <>
            {/* Team Info */}
            <Card className="p-6 bg-slate-800 border-slate-700 mb-8">
              <div className="flex items-center gap-4 mb-4">
                <Users className="w-8 h-8 text-blue-400" />
                <div>
                  <h2 className="text-2xl font-bold text-white">{team.name}</h2>
                  <p className="text-slate-400 text-sm">
                    {isLeader() ? "You are the team leader" : "You are a team member"}
                  </p>
                </div>
              </div>
            </Card>

            {/* Members List */}
            <Card className="p-6 bg-slate-800 border-slate-700">
              <h3 className="text-xl font-bold text-white mb-4">Team Members ({team.members?.length || 0})</h3>

              {!team.members || team.members.length === 0 ? (
                <p className="text-slate-400">No team members</p>
              ) : (
                <div className="space-y-3">
                  {team.members.map((member: any, idx: number) => {
                    const memberName = member.user?.name || member.name || "Unknown";
                    const memberEmail = member.user?.email || member.email || "unknown@example.com";
                    const isLeaderMember = String(member.user?._id || member.userId) === String(team.leader);

                    return (
                      <div key={idx} className="flex items-center justify-between p-3 bg-slate-700 rounded-lg">
                        <div>
                          <p className="text-white font-medium">{memberName}</p>
                          <p className="text-slate-400 text-sm">{memberEmail}</p>
                          {isLeaderMember && <span className="text-xs text-blue-300 mt-1">Team Leader</span>}
                        </div>

                        {isLeader() && !isLeaderMember && (
                          <button
                            onClick={() => handleRemoveMember(memberEmail, memberName)}
                            className="text-red-500 hover:text-red-400 transition flex items-center gap-1 text-sm"
                          >
                            <Trash2 size={16} />
                            Remove
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Leave Team Section - Only for non-leaders */}
              {!isLeader() && (
                <div className="mt-6 pt-6 border-t border-slate-600">
                  <p className="text-slate-400 text-sm mb-4">
                    You can leave this team at any time.
                  </p>
                  <button
                    onClick={handleLeaveTeam}
                    className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
                  >
                    <LogOut size={18} />
                    Leave Team
                  </button>
                </div>
              )}

              {isLeader() && (
                <div className="mt-6 pt-6 border-t border-slate-600">
                  <Button
                    variant="default"
                    onClick={() => navigate("/dashboard")}
                  >
                    Go to Dashboard
                  </Button>
                </div>
              )}
            </Card>
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-slate-400">You are not part of a team yet</p>
            <Button
              variant="default"
              onClick={() => navigate("/signup")}
              className="mt-4"
            >
              Create or Join a Team
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
