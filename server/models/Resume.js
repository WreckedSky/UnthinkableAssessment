const mongoose = require('mongoose');

const resumeSchema = new mongoose.Schema({
  fileName: { type: String, required: true },
  fileUrl: String,
  uploadedAt: { type: Date, default: Date.now },
  rawText: { type: String, required: true },
  parsedData: {
    name: String,
    email: String,
    phone: String,
    skills: [String],
    experience: [
      {
        title: String,
        company: String,
        duration: String,
        description: String,
      },
    ],
    education: [
      {
        degree: String,
        school: String,
        year: String,
      },
    ],
    summary: String,
  },
  matchScores: [
    {
      jobDescription: String,
      score: Number,
      justification: String,
      createdAt: { type: Date, default: Date.now },
    },
  ],
});

module.exports = mongoose.model('Resume', resumeSchema);