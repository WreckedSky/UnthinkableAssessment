const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const parseResume = async (file) => {
  let rawText = '';

  if (file.mimetype === 'application/pdf') {
    const extractTextFromPdfBuffer = async (buffer) => {
      const uint8 = new Uint8Array(buffer);
      let pdfjsLib;
      try {
        pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.js');
      } catch (e) {
        pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
      }

      const loadingTask = pdfjsLib.getDocument({ data: uint8 });
      const pdf = await loadingTask.promise;
      let fullText = '';

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map((item) => item.str || item.toString());
        fullText += strings.join(' ') + '\n\n';
      }

      return fullText;
    };

    rawText = await extractTextFromPdfBuffer(file.buffer);
  } else {
    rawText = file.buffer.toString('utf-8');
  }

  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const prompt = `Extract the following information from this resume and return as JSON:
  {
    "name": "Full name",
    "email": "Email address",
    "phone": "Phone number",
    "skills": ["skill1", "skill2", ...],
    "experience": [
      {
        "title": "Job title",
        "company": "Company name",
        "duration": "Time period",
        "description": "Brief description"
      }
    ],
    "education": [
      {
        "degree": "Degree type",
        "school": "School/University name",
        "year": "Graduation year"
      }
    ],
    "summary": "Brief professional summary"
  }

  Resume Text:
  ${rawText}

  Return ONLY valid JSON, no additional text.`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  
  let structured;
  try {
    structured = JSON.parse(responseText);
  } catch (e) {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    structured = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
  }

  return {
    rawText,
    structured: structured || {},
  };
};

const matchWithJobDescription = async (resume, jobDescription) => {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

  const prompt = `You are an expert HR recruiter. Analyze the candidate's resume and compare it with the job description.

RESUME DATA:
Name: ${resume.parsedData.name || 'N/A'}
Email: ${resume.parsedData.email || 'N/A'}
Phone: ${resume.parsedData.phone || 'N/A'}
Skills: ${resume.parsedData.skills?.join(', ') || 'N/A'}
Experience: ${
    resume.parsedData.experience
      ?.map((e) => `${e.title} at ${e.company} (${e.duration})`)
      .join('; ') || 'N/A'
  }
Education: ${
    resume.parsedData.education
      ?.map((e) => `${e.degree} from ${e.school}`)
      .join('; ') || 'N/A'
  }

JOB DESCRIPTION:
${jobDescription}

Provide a JSON response with:
{
  "score": <number 1-10>,
  "matchedSkills": ["skill1", "skill2", ...],
  "missingSkills": ["skill1", "skill2", ...],
  "justification": "Detailed explanation of why this score (2-3 sentences)",
  "strengths": ["strength1", "strength2", ...],
  "recommendations": ["recommendation1", "recommendation2", ...]
}

Return ONLY valid JSON.`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  
  let parsed;
  try {
    parsed = JSON.parse(responseText);
  } catch (e) {
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : { score: 0 };
  }

  return {
    score: parsed.score || 0,
    matchedSkills: parsed.matchedSkills || [],
    missingSkills: parsed.missingSkills || [],
    justification: parsed.justification || '',
    strengths: parsed.strengths || [],
    recommendations: parsed.recommendations || [],
  };
};

module.exports = { parseResume, matchWithJobDescription };