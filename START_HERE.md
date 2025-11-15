# 🎬 START HERE - First Steps

## What You Just Got

A **complete Round 1 Assessment System** with MCQ questions, coding challenges, and admin management!

---

## ⏱️ Next 5 Minutes - Setup

### Step 1: Seed Questions (90 seconds)
```bash
cd backend
npm run seed:questions
```

**What it does**: Loads 5 MCQ questions + 2 coding problems into MongoDB

**Expected output**:
```
✓ Created 5 MCQs
✓ Created 2 Coding Questions
✓ Seed completed successfully!
```

### Step 2: Start Backend (60 seconds)
```bash
npm run dev
```

**Expected output**:
```
Server running on http://localhost:5000
```

### Step 3: Start Frontend (60 seconds)
```bash
# In new terminal, in project root
npm run dev
```

**Expected output**:
```
Local:   http://localhost:3000
or
Local:   http://localhost:5173
```

### Step 4: Test (90 seconds)

1. **Signup**: Go to http://localhost:3000/signup
   - Email: `test@example.com`
   - Name: `Test User`
   - Password: `Test@123`

2. **Create Team**: After signup, create a team

3. **Go to Dashboard**: Click dashboard link

4. **Start Assessment**: Click "Start Assessment" button

5. **Answer Questions**: Complete MCQs and coding problems

6. **Submit**: Click "Submit Round" to finalize

✅ **You should see your score!**

---

## 📊 What Happens Behind The Scenes

1. **MCQs Auto-Graded** → Correct answers checked automatically
2. **Coding Solutions Scored** → Based on visible test cases
3. **Score Saved** → Stored in MongoDB
4. **Team Scores Tracked** → Admin can view leaderboard

---

## 🛠️ Admin Panel (Optional)

### Access Admin Dashboard:

1. **Login as Admin** (needs to be added to admin collection first)
2. Go to http://localhost:3000/admin
3. Login with admin credentials
4. Navigate to "Questions & Scores" tab

### What You Can Do:
- ✏️ Create new MCQ questions
- 📋 View all coding problems
- 📊 See leaderboard with all scores
- 🗑️ Delete questions if needed

---

## 📂 Where Are The Key Files?

```
Backend:
✨ backend/src/models/mcq.model.js
✨ backend/src/models/codingQuestion.model.js
✨ backend/src/models/roundScore.model.js
✨ backend/src/scripts/seedQuestions.js

Frontend:
✨ src/components/Round1Assessment.tsx
✨ src/components/AdminQuestionsPanel.tsx
✨ src/pages/Dashboard.tsx (updated)

Routes:
✨ /round1 → Participant assessment
✨ /admin/questions → Admin panel
```

---

## ✅ Verify It's Working

1. **Questions Loaded?**
   - Login and start assessment
   - Should see 5 MCQ questions

2. **Scoring Works?**
   - Answer MCQs
   - Submit MCQs
   - Should show score

3. **Saved to Database?**
   - In MongoDB, check `roundscores` collection
   - Should have entry with your userId

4. **Admin Panel?**
   - Login as admin
   - Go to `/admin/questions`
   - Should see MCQs and scores

---

## 🎯 Pre-loaded Content

### 5 MCQ Questions:
1. Binary search complexity
2. JavaScript data types  
3. Merge sort complexity
4. Min heap properties
5. DFS definition

### 2 Coding Problems:
1. **Find All Pairs With Given Sum**
   - Input: Array + target sum
   - Output: Pairs of indices
   
2. **Detect Cycle in Graph**
   - Input: Adjacency list
   - Output: true/false if cycle exists

---

## 📋 Scoring System

**MCQs**: 5 marks total (1 mark each)
- Auto-graded immediately
- Correct answer = 1 mark

**Coding**: 20 marks total (10 marks each)
- Test-case based grading
- All tests pass = 10 marks
- Partial tests = proportional marks

**Total**: 25 marks per round

---

## 🚨 Common Issues

### "No questions appearing"
```bash
# Make sure you ran seed:
cd backend
npm run seed:questions
```

### "Backend not running"
```bash
# Check on port 5000:
curl http://localhost:5000/api/admin/is-admin

# Should return: {"isAdmin":false,"role":null}
```

### "Can't see scores"
1. Make sure you're in a team before assessment
2. Check MongoDB is running
3. Look in `roundscores` collection

---

## 📖 Documentation

For more details:

- **QUICKSTART.md** - 5 min quick start
- **IMPLEMENTATION_SUMMARY.md** - What was built
- **ROUND1_ASSESSMENT_DOCS.md** - Complete docs
- **CODING_PROBLEMS.md** - Problem details
- **DEPLOYMENT_GUIDE.md** - Production setup

---

## 🎬 Next Actions

### Immediately (Right Now):
1. ✅ Run seed script
2. ✅ Start backend and frontend
3. ✅ Test participant flow

### Soon (Next Hour):
1. 📝 Create admin account
2. 🛠️ Access admin panel
3. ✏️ Create new MCQ question
4. 📊 View leaderboard

### Later (Next Steps):
1. 🚀 Deploy to production
2. 📧 Invite participants
3. 📊 Monitor scores
4. 🎓 Announce winners

---

## ✨ That's It!

Your Round 1 Assessment System is **ready to use**.

- Start backend + frontend
- Run seed script
- Create test account
- Start assessment
- See your score!

**Everything is implemented and working.** 🎉

---

**Need help?** Check the documentation files or review code comments.

**Ready?** Start with step 1 above! 🚀
