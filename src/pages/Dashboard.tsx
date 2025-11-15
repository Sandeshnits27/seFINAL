import { useAuth } from "../context/AuthContext";
import { Navbar } from "../components/Navbar";
import { Sidebar } from "../components/Sidebar";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Trophy } from "lucide-react";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Navbar />
      <div className="pt-16">
        <div className="flex justify-end p-4">
          <button 
            onClick={() => setSidebarOpen(true)}
            className="relative w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold hover:bg-blue-700 transition"
          >
            {user?.name?.[0]?.toUpperCase()}
            <span className="absolute -top-1 -right-1 bg-green-600 text-white text-xs rounded-full px-1">
              {user?.team?.members?.length ?? 0}
            </span>
          </button>
        </div>
        <div className="max-w-7xl mx-auto px-4 py-6">
          <h1 className="text-4xl font-bold mb-2">Welcome, {user?.name}</h1>
          <p className="text-slate-600 mb-8">Hackathon 2026 - NIT Silchar</p>

          {/* Team Card */}
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h2 className="text-2xl font-semibold mb-4">Team: {user?.team?.name ?? "No team"}</h2>
            <p className="text-slate-600">Team members: <span className="font-semibold text-blue-600">{user?.team?.members?.length ?? 0}</span></p>
            {user?.team ? (
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => navigate("/team")}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                >
                  Manage Team
                </button>
              </div>
            ) : (
              <p className="text-yellow-600 mt-4">You need to join or create a team to participate</p>
            )}
          </div>

          {/* Rounds Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Round 1 */}
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-blue-500">
              <div className="flex items-center gap-3 mb-4">
                <BookOpen className="text-blue-600" size={24} />
                <h3 className="text-xl font-semibold">Round 1: MCQ & Coding</h3>
              </div>
              <p className="text-slate-600 mb-4">
                Solve multiple choice questions and coding problems to demonstrate your skills.
              </p>
              <div className="space-y-2 mb-4 text-sm text-slate-600">
                <p>• 5 MCQ Questions</p>
                <p>• 2 Coding Problems</p>
                <p>• 60 minutes time limit</p>
              </div>
              <button
                onClick={() => navigate("/round1")}
                disabled={!user?.team}
                className={`w-full px-4 py-2 rounded-lg font-semibold transition ${
                  user?.team
                    ? "bg-blue-600 hover:bg-blue-700 text-white"
                    : "bg-slate-300 text-slate-600 cursor-not-allowed"
                }`}
              >
                Start Assessment
              </button>
            </div>

            {/* Round 2 */}
            <div className="bg-white rounded-lg shadow-lg p-6 border-l-4 border-purple-500">
              <div className="flex items-center gap-3 mb-4">
                <Trophy className="text-purple-600" size={24} />
                <h3 className="text-xl font-semibold">Round 2: Problem Statement</h3>
              </div>
              <p className="text-slate-600 mb-4">
                Team leaders submit problem statements with solutions and presentations.
              </p>
              <div className="space-y-2 mb-4 text-sm text-slate-600">
                <p>• Team leader only</p>
                <p>• Submit problem statement</p>
                <p>• Upload PPT presentation</p>
              </div>
              <button
                onClick={() => navigate("/dashboard")}
                className="w-full px-4 py-2 rounded-lg font-semibold transition bg-purple-600 hover:bg-purple-700 text-white"
              >
                View Details
              </button>
            </div>
          </div>
        </div>
      </div>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
    </div>
  );
}