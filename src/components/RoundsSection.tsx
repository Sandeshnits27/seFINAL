import React, { useState, useEffect } from "react";
import { CheckCircle, Code, Monitor, Trophy } from 'lucide-react';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { QuestionModal } from './QuestionModal';
import { useAuth } from "../context/AuthContext";
import * as adminClient from "../services/admin.client";
import * as participationClient from "../services/participation.client";

export function RoundsSection() {
  const [openRound, setOpenRound] = useState<null | string>(null);
  const { user } = useAuth();
  const [round1Date, setRound1Date] = useState<string | null>(null);
  const [round2Date, setRound2Date] = useState<string | null>(null);

  // round2 form state
  const [problemStatement, setProblemStatement] = useState("");
  const [pptFile, setPptFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [teamRound2Submission, setTeamRound2Submission] = useState<any | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const resp = await adminClient.getRoundDates();
        setRound1Date(resp.round1Date || null);
        setRound2Date(resp.round2Date || null);
      } catch (err) {
        // ignore
      }
    })();

    (async () => {
      try {
        if (user) {
          const t = await participationClient.getTeamRound2();
          if (t && t.found) setTeamRound2Submission(t.submission);
        }
      } catch (err) {
        // ignore
      }
    })();
  }, []);

  const isLeader = () => {
    if (!user) return false;
    if (!user.team) return false;
    // team.leader may be object or id
    return String(user.team.leader) === String(user._id);
  };

  const canSubmitRound2 = () => {
    if (!round2Date) return true; // no restriction set
    const cutoff = new Date(round2Date).getTime();
    return Date.now() < cutoff;
  };

  const submitRound2 = async () => {
    if (!user) return alert("You must be logged in to submit.");
    if (!isLeader()) return alert("Only the team leader can submit the problem statement and PPT.");
    if (!canSubmitRound2()) return alert("Submission window has closed for Round 2.");

    try {
      setSubmitting(true);
      let pptBase64: string | undefined = undefined;
      let pptName: string | undefined = undefined;
      if (pptFile) {
        pptName = pptFile.name;
        pptBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            // strip prefix
            const base64 = result.split(",")[1];
            resolve(base64);
          };
          reader.onerror = reject;
          reader.readAsDataURL(pptFile);
        });
      }

      const resp = await participationClient.submitRound2({
        problemStatement,
        pptBase64,
        pptName,
      });
      alert("Submission saved");
      setOpenRound(null);
      setProblemStatement("");
      setPptFile(null);
    } catch (err: any) {
      console.error(err);
      alert(err?.error || "Failed to submit");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="rounds" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl text-gray-900 mb-4">Competition Rounds</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Three progressive rounds designed to test your skills and find the best talent
          </p>
        </div>

        <div className="space-y-8">
          {/* Round 1 */}
          <Card className="p-8 border-l-4 border-l-blue-500 hover:shadow-xl transition">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div className="flex items-center gap-4 mb-4 md:mb-0">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <Monitor className="w-8 h-8 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-2xl text-gray-900">Round 1: Screening Round</h3>
                  <p className="text-gray-600">Online Assessment</p>
                </div>
              </div>
              <Badge className="bg-blue-600 w-fit">Online</Badge>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div>
                <p className="text-sm text-gray-500 mb-1">Date</p>
                <p className="text-gray-900">January 2026 (Second Week)</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Format</p>
                <p className="text-gray-900">MCQs, Aptitude & Basic Coding</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Qualification</p>
                <p className="text-gray-900">50% marks or Top 75%</p>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="text-gray-900 mb-2">Objective</h4>
              <p className="text-gray-600">
                A comprehensive screening round to assess fundamental knowledge in programming, 
                problem-solving abilities, and logical reasoning. Top performers advance to Round 2.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="default" onClick={() => setOpenRound("round1")}>
                Participate
              </Button>
            </div>
          </Card>

          {/* Round 2 */}
          <Card className="p-8 border-l-4 border-l-purple-500 hover:shadow-xl transition">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div className="flex items-center gap-4 mb-4 md:mb-0">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                  <Code className="w-8 h-8 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-2xl text-gray-900">Round 2: Coding Challenge</h3>
                  <p className="text-gray-600">Advanced Problem Solving</p>
                </div>
              </div>
              <Badge className="bg-purple-600 w-fit">Online</Badge>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div>
                <p className="text-sm text-gray-500 mb-1">Date</p>
                <p className="text-gray-900">February 2026 (First Week)</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Format</p>
                <p className="text-gray-900">Coding & AI/ML Problems</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Qualification</p>
                <p className="text-gray-900">Top Performers Advance</p>
              </div>
            </div>

            <div className="bg-purple-50 rounded-lg p-4">
              <h4 className="text-gray-900 mb-2">Objective</h4>
              <p className="text-gray-600">
                Tackle complex problem statements focused on coding challenges and AI/ML applications. 
                Demonstrate your ability to design efficient algorithms and implement cutting-edge solutions.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <Button variant="default" onClick={() => setOpenRound("round2")}>
                Participate
              </Button>
            </div>
          </Card>

          {/* Round 3 */}
          <Card className="p-8 border-l-4 border-l-amber-500 hover:shadow-xl transition">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
              <div className="flex items-center gap-4 mb-4 md:mb-0">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center">
                  <Trophy className="w-8 h-8 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-2xl text-gray-900">Round 3: Final Hackathon</h3>
                  <p className="text-gray-600">On-Campus Competition</p>
                </div>
              </div>
              <Badge className="bg-amber-600 w-fit">Offline @ NIT Silchar</Badge>
            </div>

            <div className="grid md:grid-cols-3 gap-6 mb-6">
              <div>
                <p className="text-sm text-gray-500 mb-1">Date</p>
                <p className="text-gray-900">February 2026 (Last Week)</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Venue</p>
                <p className="text-gray-900">NIT Silchar, Assam</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Format</p>
                <p className="text-gray-900">Real-time Hackathon</p>
              </div>
            </div>

            <div className="bg-amber-50 rounded-lg p-4 mb-6">
              <h4 className="text-gray-900 mb-2">Objective</h4>
              <p className="text-gray-600">
                The ultimate test! Compete live at NIT Silchar campus with real-time problem-solving challenges. 
                Work with your team to create innovative solutions under time constraints.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-white rounded-lg p-4 border border-amber-200">
                <h4 className="text-gray-900 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-amber-600" />
                  Included Benefits
                </h4>
                <ul className="space-y-2 text-gray-600">
                  <li>• Free accommodation during the event</li>
                  <li>• Local sightseeing opportunities</li>
                  <li>• Academic interaction sessions</li>
                  <li>• Conference Gala Dinner</li>
                </ul>
              </div>
              <div className="bg-white rounded-lg p-4 border border-amber-200">
                <h4 className="text-gray-900 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-amber-600" />
                  Event Highlights
                </h4>
                <ul className="space-y-2 text-gray-600">
                  <li>• Live mentorship from experts</li>
                  <li>• Networking with peers nationwide</li>
                  <li>• Industry exposure</li>
                  <li>• Award ceremony</li>
                </ul>
              </div>
            </div>
          </Card>
        </div>

        <div className="mt-12 bg-gray-100 rounded-xl p-8">
          <h3 className="text-2xl text-gray-900 mb-4">Eligibility Criteria</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="text-gray-900 mb-3">Team Composition</h4>
              <ul className="space-y-2 text-gray-600">
                <li>• Teams of up to 3 members</li>
                <li>• Students from UG/PG/PhD backgrounds</li>
                <li>• All team members must be currently enrolled students</li>
              </ul>
            </div>
            <div>
              <h4 className="text-gray-900 mb-3">Requirements</h4>
              <ul className="space-y-2 text-gray-600">
                <li>• Valid student ID required</li>
                <li>• All team members must register</li>
                <li>• Familiarity with programming and AI/ML concepts</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <QuestionModal
        open={openRound !== null && openRound !== "round2"}
        round={openRound}
        onClose={() => setOpenRound(null)}
      />

      {openRound === "round2" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpenRound(null)} />
          <div className="bg-white rounded-lg p-6 z-10 max-w-2xl w-full">
            {isLeader() ? (
              <>
                <h3 className="text-xl font-semibold mb-4">Round 2 Submission</h3>
                <p className="text-sm text-gray-600 mb-4">Only the team leader can submit a problem statement and upload a PPT before the admin-set cutoff.</p>

                <label className="block mb-2 text-sm font-medium">Problem Statement</label>
                <textarea value={problemStatement} onChange={(e) => setProblemStatement(e.target.value)} className="w-full p-2 border rounded mb-4" rows={5} />

                <label className="block mb-2 text-sm font-medium">Upload PPT (optional)</label>
                <input type="file" accept=".ppt,.pptx" onChange={(e) => setPptFile(e.target.files ? e.target.files[0] : null)} className="mb-4" />

                <div className="flex gap-2 justify-end">
                  <Button variant="ghost" onClick={() => setOpenRound(null)}>Cancel</Button>
                  <Button variant="default" onClick={submitRound2} disabled={submitting}>{submitting ? "Submitting..." : "Submit"}</Button>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-xl font-semibold mb-4">Round 2 Problem</h3>
                {!teamRound2Submission ? (
                  <div className="text-gray-600">The team leader has not submitted a problem statement yet.</div>
                ) : (
                  <>
                    <div className="text-sm text-gray-500 mb-2">Submitted by: <span className="font-medium text-gray-800">{teamRound2Submission.userId}</span></div>
                    <div className="mb-4 text-gray-800 whitespace-pre-wrap">{teamRound2Submission.answers?.problemStatement || "(no problem statement)"}</div>
                    {teamRound2Submission.answers?.pptUrl && (
                      <a className="text-blue-600" href={teamRound2Submission.answers.pptUrl} target="_blank" rel="noreferrer">Download PPT</a>
                    )}
                  </>
                )}
                <div className="mt-4 flex justify-end">
                  <Button variant="ghost" onClick={() => setOpenRound(null)}>Close</Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
