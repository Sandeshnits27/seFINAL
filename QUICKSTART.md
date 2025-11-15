# Quick Start Guide - Round 1 Assessment System

## 1. Seed the Database with Questions

```bash
cd backend
npm run seed:questions
```

This will create:
- 5 MCQ questions
- 2 Coding problems (Find All Pairs, Detect Cycle)

## 2. Access the System

### For Participants:
1. **Login** at `http://localhost:3000/login`
2. **Create/Join a Team** via Signup
3. **Go to Dashboard** → Click "Start Assessment" under Round 1 card
4. **Answer MCQs** → Select options → Submit to auto-grade
5. **Solve Coding Problems** → Write code → Test → Submit
6. **View Results** → See scores immediately

### For Admins:
1. **Admin Login** at `http://localhost:3000/admin`
2. **Go to Admin Dashboard** → Click "Questions & Scores"
3. **Create New MCQs**: Tab "MCQ Questions" → "Add MCQ" button
4. **Create Coding Questions**: Tab "Coding Questions" (manual creation needed via API)
5. **View Leaderboard**: Tab "Scores & Results" → Select round

## 3. API Examples

### Create MCQ (Admin)
```bash
curl -X POST http://localhost:5000/api/admin/mcq \
  -H "Content-Type: application/json" \
  -H "Cookie: jwt=<admin_token>" \
  -d '{
    "round": "round1",
    "questionNumber": 1,
    "question": "What is 2+2?",
    "options": [
      {"id": "A", "text": "3"},
      {"id": "B", "text": "4"},
      {"id": "C", "text": "5"},
      {"id": "D", "text": "6"}
    ],
    "correctAnswer": "B",
    "marks": 1,
    "difficulty": "easy"
  }'
```

### Get MCQs (Public, no answers)
```bash
curl http://localhost:5000/api/admin/mcqs/round1
```

### Submit MCQ Answers
```bash
curl -X POST http://localhost:5000/api/participation/assessment/mcq-answers \
  -H "Content-Type: application/json" \
  -H "Cookie: jwt=<user_token>" \
  -d '{
    "round": "round1",
    "answers": {
      "mcqId1": "A",
      "mcqId2": "B"
    }
  }'
```

### Get Round Scores (Admin)
```bash
curl http://localhost:5000/api/admin/round-scores?round=round1 \
  -H "Cookie: jwt=<admin_token>"
```

## 4. Key Files Changed/Created

**Backend:**
- ✅ `models/mcq.model.js` - MCQ schema
- ✅ `models/codingQuestion.model.js` - Coding problem schema
- ✅ `models/roundScore.model.js` - Score tracking schema
- ✅ `controllers/admin.controller.js` - MCQ/CQ/Score endpoints
- ✅ `controllers/participation.controller.js` - Assessment endpoints
- ✅ `routes/admin.routes.js` - Admin question routes
- ✅ `routes/participation.routes.js` - Assessment routes
- ✅ `scripts/seedQuestions.js` - Initial questions

**Frontend:**
- ✅ `components/Round1Assessment.tsx` - Assessment UI
- ✅ `components/AdminQuestionsPanel.tsx` - Admin questions UI
- ✅ `services/assessment.client.ts` - Assessment API client
- ✅ `services/question.admin.client.ts` - Admin questions API client
- ✅ `pages/Dashboard.tsx` - Updated with Round 1 card
- ✅ `routes/index.tsx` - New routes added

## 5. Database Schema

### MCQ Collection
```javascript
{
  round: "round1",
  questionNumber: 1,
  question: "Text",
  options: [{id: "A", text: "Option A"}, ...],
  correctAnswer: "A",
  marks: 1,
  difficulty: "easy|medium|hard",
  isActive: true,
  createdAt: Date
}
```

### RoundScore Collection
```javascript
{
  userId: ObjectId,
  teamId: ObjectId,
  round: "round1",
  mcqAttempted: 5,
  mcqCorrect: 4,
  mcqScore: 4,
  mcqAnswers: Map<questionId, answer>,
  codingAttempted: 2,
  codingPassed: 1,
  codingScore: 15,
  codingSubmissions: [{questionId, code, testsPassed, score}, ...],
  totalScore: 19,
  status: "in_progress|submitted",
  startedAt: Date,
  submittedAt: Date,
  duration: 3600
}
```

## 6. Workflow Visualization

```
Participant Flow:
1. User creates/joins team
2. User goes to Dashboard
3. Click "Start Assessment"
4. Answer 5 MCQ questions
5. Solve 2 coding problems
6. Submit round
7. View final score

Admin Flow:
1. Admin logs in
2. Navigate to Questions & Scores
3. Create MCQs and Coding Questions
4. Monitor submissions
5. View leaderboard
```

## 7. Scoring Rules

**MCQ:**
- Auto-graded on submission
- 1 point per correct answer
- Total MCQ marks = number of questions

**Coding:**
- Graded based on test cases
- 100% pass = Full marks
- Partial pass = (passed / total) × marks
- Example: 8/10 tests = 80% of question marks

**Total Score:**
- Sum of MCQ score + Coding score
- Displayed in leaderboard
- Used for ranking

## 8. Common Issues

| Issue | Solution |
|-------|----------|
| Questions not appearing | Run `npm run seed:questions` in backend |
| Admin access denied | Login at `/admin` first |
| Scores not saving | Ensure user is in a team |
| Code doesn't execute | Test runner is simulated - will show mock results |

## 9. Environment Variables

Ensure these are set in `.env`:

**Backend:**
```
MONGO_URI=mongodb://localhost:27017/hackathon
PORT=5000
JWT_SECRET=your_secret
```

**Frontend:**
```
VITE_API_BASE=http://localhost:5000/api
```

## 10. Next Steps After Deployment

1. Run seed script to populate questions
2. Create admin account
3. Test with participant account
4. Verify scores are saving to MongoDB
5. Check admin leaderboard displays correctly

---

**Ready to go live!** 🚀
