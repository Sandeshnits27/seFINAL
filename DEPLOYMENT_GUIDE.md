# Deployment & Setup Guide

## Step 1: Clone/Update Repository

```bash
git pull origin main
cd SoftwareProject
```

---

## Step 2: Backend Setup

### 2.1 Install Dependencies
```bash
cd backend
npm install
```

### 2.2 Environment Setup
Create `.env` file in `backend/` directory:
```
MONGO_URI=mongodb://localhost:27017/hackathon
PORT=5000
JWT_SECRET=your_secure_secret_key_here
NODE_ENV=development
```

### 2.3 Start MongoDB
```bash
# If running locally
mongod

# Or if using MongoDB Atlas, update MONGO_URI with your connection string
```

### 2.4 Verify Backend Connection
```bash
npm run dev
# You should see: "Server running on http://localhost:5000"
```

### 2.5 Seed Questions (Important!)
```bash
# In a new terminal, in the backend directory:
npm run seed:questions

# Output should show:
# ✓ Created 5 MCQs
# ✓ Created 2 Coding Questions
# ✓ Seed completed successfully!
```

---

## Step 3: Frontend Setup

### 3.1 Install Dependencies
```bash
cd ../
npm install
```

### 3.2 Environment Setup
Create `.env.local` file in project root (if needed):
```
VITE_API_BASE=http://localhost:5000/api
```

### 3.3 Start Frontend
```bash
npm run dev
# Frontend will be available at http://localhost:3000 or http://localhost:5173
```

---

## Step 4: Create Admin Account

### 4.1 Signup as Regular User
1. Go to `http://localhost:3000/signup`
2. Create an account with test email: `admin@test.com`
3. Password: `Admin@123`

### 4.2 Make User Admin
In MongoDB, run this query:

```javascript
// Using MongoDB Compass or mongosh
db.admins.insertOne({
  user: ObjectId("USER_ID_FROM_STEP_4.1"),
  role: "admin",
  createdAt: new Date()
})
```

Or via API (if you already have an admin):
```bash
curl -X PUT http://localhost:5000/api/admin/role \
  -H "Content-Type: application/json" \
  -H "Cookie: jwt=<existing_admin_token>" \
  -d '{"userId": "<new_admin_id>", "role": "admin"}'
```

---

## Step 5: Create Test Participant Account

1. Go to `http://localhost:3000/signup`
2. Create account: `participant@test.com`
3. Password: `Test@123`

---

## Step 6: Verify Everything Works

### 6.1 Test Participant Flow
1. Login as participant
2. Create or join a team
3. Go to Dashboard
4. Click "Start Assessment" under Round 1
5. Answer MCQs and solve coding problems
6. Submit round

### 6.2 Test Admin Panel
1. Login as admin
2. Go to `http://localhost:3000/admin`
3. Navigate to Admin Dashboard
4. Click "Questions & Scores" tab
5. Verify MCQs and coding questions are displayed
6. Create a new MCQ
7. Check leaderboard shows participant's score

---

## Step 7: Verify Database

### 7.1 Check MCQs Inserted
```javascript
// In MongoDB
db.mcqs.find({round: "round1"}).count()
// Should return: 5
```

### 7.2 Check RoundScore Created
```javascript
// After participant submits assessment
db.roundscores.find({round: "round1"}).pretty()
// Should show participant's score with all fields populated
```

### 7.3 Verify User Team Assignment
```javascript
db.users.findOne({email: "participant@test.com"})
// Should have team field populated
```

---

## Production Deployment

### Option A: Deploy on Render/Heroku

#### Backend Deployment
1. Push code to GitHub
2. Create Render/Heroku app
3. Set environment variables:
   - `MONGO_URI`: Your production MongoDB URL
   - `JWT_SECRET`: Strong secret key
   - `NODE_ENV`: production
4. Set build command: `npm run seed:questions`
5. Deploy

#### Frontend Deployment
1. Set `VITE_API_BASE` to production backend URL
2. Run `npm run build`
3. Deploy to Vercel/Netlify
4. Set environment variable `VITE_API_BASE`

### Option B: Deploy on AWS/Azure

Follow standard Node.js/React deployment procedures with your provider.

---

## Troubleshooting

### Issue: "MCQs not appearing"
**Solution:**
```bash
cd backend
npm run seed:questions
```

### Issue: "Backend connection failed"
**Solution:**
1. Check MongoDB is running: `mongosh`
2. Check PORT 5000 is available
3. Check `.env` has correct `MONGO_URI`
4. Restart backend: `npm run dev`

### Issue: "Admin access denied"
**Solution:**
1. Verify user is in `admins` collection
2. Check JWT cookie is being set
3. Clear browser cookies and re-login

### Issue: "Scores not saving"
**Solution:**
1. Verify user is in a team before assessment
2. Check MongoDB connection
3. Check `RoundScore` collection in MongoDB
4. Verify auth middleware is working

### Issue: "Test connection to backend"
```bash
curl http://localhost:5000/api/admin/is-admin
# Should return: {"isAdmin":false,"role":null}
```

---

## Database Backups

### Create Backup
```bash
mongodump --uri "mongodb://localhost:27017/hackathon" --out ./backups
```

### Restore from Backup
```bash
mongorestore --uri "mongodb://localhost:27017/hackathon" ./backups/hackathon
```

---

## Monitoring & Logs

### Backend Logs
```bash
# Development logs go to console
npm run dev

# Production logs
pm2 logs
```

### Frontend Issues
1. Check browser console (F12)
2. Check network tab for API errors
3. Look for CORS issues

---

## Performance Tuning

### MongoDB Indexes
```javascript
// Recommended indexes for performance
db.mcqs.createIndex({round: 1})
db.codingquestions.createIndex({round: 1})
db.roundscores.createIndex({userId: 1, round: 1})
db.roundscores.createIndex({teamId: 1, round: 1})
```

### Caching Strategy
- Cache MCQs in frontend (won't change often)
- Cache coding questions
- Don't cache scores (real-time)

---

## Post-Deployment Checklist

- [ ] MongoDB is running and connected
- [ ] Backend server is running on port 5000
- [ ] Frontend is running on port 3000/5173
- [ ] Seed script has been executed
- [ ] Admin account is created
- [ ] Test participant account can login
- [ ] Assessment can be started
- [ ] Scores are being saved
- [ ] Admin leaderboard shows scores
- [ ] All routes are accessible
- [ ] No console errors
- [ ] No network errors

---

## First-Time Setup Summary

```bash
# 1. Backend setup
cd backend
npm install
npm run dev
# Open new terminal in backend
npm run seed:questions

# 2. Frontend setup (new terminal)
cd ..
npm install
npm run dev

# 3. Create admin account
# - Signup at http://localhost:3000/signup
# - Insert into admin collection via MongoDB

# 4. Test
# - Login as participant
# - Create team
# - Start assessment
# - Login as admin
# - View scores
```

---

## Maintenance Tasks

### Daily
- Monitor error logs
- Check database connectivity
- Verify assessments are submitting

### Weekly
- Backup database
- Review user feedback
- Check performance metrics

### Monthly
- Update dependencies
- Review and optimize queries
- Analyze user engagement

---

## Support Contacts

- **MongoDB Issues**: Check MongoDB logs in `/var/log/mongodb/`
- **Backend Issues**: Check terminal running `npm run dev`
- **Frontend Issues**: Check browser console with F12
- **Database Backup**: See backup procedures above

---

**Setup Complete!** 🎉

Your Round 1 Assessment System is now ready for use.

