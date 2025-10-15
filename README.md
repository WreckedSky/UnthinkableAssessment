# 🚀 Smart Resume Screener

An intelligent, AI-powered resume screening application that automates candidate evaluation using Google's Gemini LLM. Upload multiple resumes, provide a job description, and get instant match scores with detailed justifications.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D16.0.0-brightgreen.svg)
![React](https://img.shields.io/badge/react-18.0.0-61dafb.svg)
![MongoDB](https://img.shields.io/badge/mongodb-latest-47A248.svg)

---

## Features

- **Batch Resume Upload** - Upload up to 50 resumes simultaneously (PDF/TXT)
- **AI-Powered Parsing** - Automatic extraction of skills, experience, and education using Gemini
- **Intelligent Matching** - Semantic matching between resumes and job descriptions
- **Detailed Analytics** - Match scores (1-10), matched/missing skills, strengths, and recommendations
- **Persistent Storage** - MongoDB database for resume management
- **Modern UI** - Beautiful, responsive interface with drag-and-drop functionality
- **Real-time Results** - Instant candidate ranking with justifications

---

## Architecture

### Tech Stack

**Frontend:**
- React 18
- Axios for API calls
- Lucide React for icons
- React Dropzone for file uploads
- Custom CSS with gradient design

**Backend:**
- Node.js & Express
- MongoDB with Mongoose
- Multer for file handling
- PDF-Parse for PDF extraction
- Google Generative AI (Gemini 1.5 Flash)

**Database:**
- MongoDB (local or Atlas)

### System Design

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   React     │────────▶│  Express    │────────▶│   MongoDB   │
│   Frontend  │◀────────│   Backend   │◀────────│   Database  │
└─────────────┘         └─────────────┘         └─────────────┘
                               │
                               │
                               ▼
                        ┌─────────────┐
                        │   Gemini    │
                        │     LLM     │
                        └─────────────┘
```

---

## Prerequisites

- **Node.js** >= 16.0.0
- **npm** >= 8.0.0
- **MongoDB** (local installation or Atlas account)
- **Google Gemini API Key** ([Get it here](https://aistudio.google.com/app/apikey))

---

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/WreckedSky/UnthinkableAssessment smart-resume-screener
cd smart-resume-screener
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/resume_screener
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
```

### 3. Frontend Setup

```bash
cd ../client
npm install
```

Create `.env` file:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 4. MongoDB Setup

**Option A: Local MongoDB**
```bash
# macOS
brew install mongodb-community
brew services start mongodb-community

# Ubuntu/Debian
sudo apt-get install mongodb
sudo systemctl start mongod

# Windows
# Download from https://www.mongodb.com/try/download/community
```

**Option B: MongoDB Atlas**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get connection string
4. Update `MONGODB_URI` in `server/.env`

---

## Running the Application

### Start Backend Server
```bash
cd server
npm run dev
```
Server will run on `http://localhost:5000`

### Start Frontend
```bash
cd client
npm start
```
Application will open at `http://localhost:3000`

---

## Project Structure

```
smart-resume-screener/
├── server/
│   ├── models/
│   │   └── Resume.js              # MongoDB schema
│   ├── routes/
│   │   └── resumes.js             # API routes
│   ├── services/
│   │   └── resumeService.js       # Business logic & LLM integration
│   ├── server.js                  # Express server entry point
│   ├── .env                       # Environment variables
│   └── package.json
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── App.js                 # Main React component
│   │   ├── App.css                # Styling
│   │   ├── api.js                 # API client
│   │   └── index.js               # React entry point
│   ├── .env                       # Frontend environment variables
│   └── package.json
│
└── README.md
```

---

## API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### Upload Resumes
```http
POST /resumes/upload
Content-Type: multipart/form-data

Body: files[] (multiple files)

Response:
{
  "success": true,
  "message": "5 resumes uploaded and parsed",
  "resumes": [...]
}
```

#### Get All Resumes
```http
GET /resumes

Response: Array of resume objects
```

#### Match Single Resume
```http
POST /resumes/match
Content-Type: application/json

Body:
{
  "resumeId": "string",
  "jobDescription": "string"
}

Response:
{
  "success": true,
  "score": 8,
  "matchedSkills": [...],
  "missingSkills": [...],
  "justification": "...",
  "strengths": [...],
  "recommendations": [...]
}
```

#### Batch Match All Resumes
```http
POST /resumes/match-batch
Content-Type: application/json

Body:
{
  "jobDescription": "string"
}

Response:
{
  "success": true,
  "totalMatched": 10,
  "results": [...]
}
```

#### Delete Resume
```http
DELETE /resumes/:id

Response:
{
  "success": true,
  "message": "Resume deleted"
}
```

---

## LLM Prompts & Strategy

### Resume Parsing Prompt
```
Extract the following information from this resume and return as JSON:
{
  "name": "Full name",
  "email": "Email address",
  "phone": "Phone number",
  "skills": ["skill1", "skill2", ...],
  "experience": [...],
  "education": [...],
  "summary": "Brief professional summary"
}
```

### Job Matching Prompt
```
You are an expert HR recruiter. Analyze the candidate's resume 
and compare it with the job description.

Provide a JSON response with:
- score (1-10)
- matchedSkills
- missingSkills
- justification
- strengths
- recommendations
```

**Why this approach works:**
- Structured JSON output for reliable parsing
- Semantic understanding via Gemini's context window
- Detailed justifications for transparency
- Actionable recommendations for candidates

---

## Usage Example

1. **Upload Resumes**
   - Navigate to "Upload" tab
   - Drag and drop multiple PDF/TXT resumes
   - Wait for AI parsing completion

2. **Enter Job Description**
   - Paste the full job description in the textarea
   - Include requirements, skills, and qualifications

3. **Run Matching**
   - Click "Match All Resumes"
   - AI processes each resume against the job
   - Results appear ranked by match score

4. **Review Results**
   - View detailed analysis for each candidate
   - Check matched/missing skills
   - Read AI-generated justifications
   - Export or save top candidates

---

## Customization

### Adjust Match Score Weights
Edit `server/services/resumeService.js`:
```javascript
// Modify the Gemini prompt to emphasize certain factors
const prompt = `
  Weight technical skills 40%, 
  experience 30%, 
  education 20%, 
  cultural fit 10%
`;
```

### Change UI Theme
Edit `client/src/App.css`:
```css
/* Update gradient colors */
.header {
  background: linear-gradient(135deg, #your-color-1, #your-color-2);
}
```

### Add Email Notifications
Install nodemailer:
```bash
npm install nodemailer
```

Create notification service and integrate with matching results.

---

## Troubleshooting

### MongoDB Connection Error
```bash
# Check if MongoDB is running
mongosh

# Restart MongoDB
brew services restart mongodb-community  # macOS
sudo systemctl restart mongod            # Linux
```

### Gemini API Rate Limits
- Free tier: 60 requests per minute
- Upgrade at: https://ai.google.dev/pricing

### PDF Parsing Issues
- Ensure PDFs contain extractable text (not scanned images)
- Use OCR for image-based PDFs before upload

### CORS Errors
- Verify backend runs on port 5000
- Verify frontend runs on port 3000
- Check `.env` files are correctly configured

---

## Performance Optimization

- **Batch Processing**: Upload up to 50 resumes at once
- **Concurrent Matching**: Process multiple resumes in parallel
- **Caching**: Store parsed resumes in MongoDB to avoid re-parsing
- **Rate Limiting**: Implement queue system for large batches

---

## Security Considerations

- Never commit `.env` files to version control
- Use environment variables for all sensitive data
- Implement authentication for production deployments
- Sanitize file uploads to prevent malicious files
- Use HTTPS in production
- Rate limit API endpoints

---


## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

---
