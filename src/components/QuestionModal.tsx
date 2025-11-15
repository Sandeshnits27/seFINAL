import React, { useEffect, useState } from "react";
import { Button } from "./ui/button";
import { getQuestions, submitSubmission } from "../services/participation.client";

type MCQ = {
  id?: string;
  _id?: string;
  question: string;
  options: Array<string | { id?: string; _id?: string; text?: string }>;
};

export function QuestionModal({
  open,
  round,
  onClose,
}: {
  open: boolean;
  round: string | null;
  onClose: () => void;
}) {
  const [mcqs, setMcqs] = useState<MCQ[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [codeAnswer, setCodeAnswer] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("javascript");

  useEffect(() => {
    if (!open || !round) return;
    (async () => {
      try {
        const q = await getQuestions(round);
        setMcqs(q.mcqs ?? []);
      } catch (err) {
        console.error(err);
        alert("Failed to load questions");
      }
    })();
  }, [open, round]);

  if (!open || !round) return null;

  const handleSubmit = async () => {
    const payload = {
      userId: localStorage.getItem("userId") || "anonymous", // replace with auth id when available
      round,
      answers: {
        mcqs: answers,
        code: codeAnswer,
        language: selectedLanguage,
      },
      submittedAt: new Date().toISOString(),
    };

    try {
      await submitSubmission(payload);
      alert("Submission saved");
      onClose();
    } catch (err) {
      console.error(err);
      alert("Failed to submit");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-3xl bg-white rounded-xl shadow-lg p-6 overflow-auto max-h-[90vh]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold">Participate - {round}</h3>
          <button onClick={onClose} className="text-gray-500">Close</button>
        </div>

        <section>
          <h4 className="font-medium mb-2">MCQs (Basic)</h4>
          <div className="space-y-4">
            {mcqs.map((m) => {
              const qKey = (m as any)._id || (m as any).id || Math.random().toString(36).slice(2, 9);
              return (
                <div key={qKey} className="p-3 border rounded">
                  <p className="mb-2 text-gray-800">{m.question}</p>
                  <div className="space-y-1">
                    {m.options.map((opt) => {
                      const optKey = typeof opt === "string" ? opt : opt._id || opt.id || opt.text;
                      const optText = typeof opt === "string" ? opt : opt.text || opt.id || opt._id;
                      const optValue = typeof opt === "string" ? opt : opt.id || opt._id || opt.text;
                      return (
                        <label key={String(optKey)} className="flex items-center gap-2">
                          <input
                            type="radio"
                            name={String(qKey)}
                            value={String(optValue)}
                            checked={answers[String(qKey)] === String(optValue)}
                            onChange={() =>
                              setAnswers((s) => ({ ...s, [String(qKey)]: String(optValue) }))
                            }
                          />
                          <span>{optText}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-6">
          <h4 className="font-medium mb-2">Coding Question (Basic)</h4>
          <label className="block text-sm mb-2">Language</label>
          <select
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            className="mb-2 px-3 py-2 bg-gray-100 rounded text-sm"
          >
            <option value="javascript">javascript</option>
            <option value="python">python</option>
            <option value="java">java</option>
            <option value="c">c</option>
            <option value="cpp">cpp</option>
          </select>
          <textarea
            className="w-full p-3 border rounded h-40 font-mono text-sm"
            value={codeAnswer}
            onChange={(e) => setCodeAnswer(e.target.value)}
            placeholder="Write your code or approach here..."
          />
        </section>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit}>Submit</Button>
        </div>
      </div>
    </div>
  );
}