const express = require('express');
const Resume = require('../models/Resume');
const { parseResume, matchWithJobDescription } = require('../services/resumeService');
const multer = require('multer');

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

router.post('/upload', upload.array('files', 50), async (req, res) => {
  try {
    const uploadedResumes = [];

    for (const file of req.files) {
      const parsedData = await parseResume(file);
      
      const resume = new Resume({
        fileName: file.originalname,
        rawText: parsedData.rawText,
        parsedData: parsedData.structured,
      });

      await resume.save();
      uploadedResumes.push(resume);
    }

    res.json({
      success: true,
      message: `${uploadedResumes.length} resumes uploaded and parsed`,
      resumes: uploadedResumes,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const resumes = await Resume.find().select('-rawText');
    res.json(resumes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/match', async (req, res) => {
  try {
    const { resumeId, jobDescription } = req.body;
    const resume = await Resume.findById(resumeId);

    if (!resume) return res.status(404).json({ error: 'Resume not found' });

    const result = await matchWithJobDescription(resume, jobDescription);

    resume.matchScores.push({
      jobDescription,
      score: result.score,
      justification: result.justification,
    });

    await resume.save();

    res.json({
      success: true,
      resumeId,
      fileName: resume.fileName,
      ...result,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


router.post('/match-batch', async (req, res) => {
  try {
    const { jobDescription } = req.body;
    const resumes = await Resume.find();

    const results = [];

    for (const resume of resumes) {
      const result = await matchWithJobDescription(resume, jobDescription);

      resume.matchScores.push({
        jobDescription,
        score: result.score,
        justification: result.justification,
      });

      await resume.save();

      results.push({
        resumeId: resume._id,
        fileName: resume.fileName,
        candidateName: resume.parsedData.name,
        ...result,
      });
    }

    results.sort((a, b) => b.score - a.score);

    res.json({
      success: true,
      totalMatched: results.length,
      results,
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    await Resume.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Resume deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;