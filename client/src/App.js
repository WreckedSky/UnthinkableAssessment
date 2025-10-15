import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  Upload,
  Send,
  Trash2,
  Loader,
  CheckCircle,
  AlertCircle,
  Star,
  Zap,
  Users,
} from 'lucide-react';
import {
  uploadResumes,
  getResumes,
  batchMatchResumes,
  deleteResume,
} from './api';
import './App.css';

function App() {
  const [resumes, setResumes] = useState([]);
  const [jobDescription, setJobDescription] = useState('');
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [activeTab, setActiveTab] = useState('upload');

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    setUploading(true);
    const formData = new FormData();
    acceptedFiles.forEach((file) => {
      formData.append('files', file);
    });

    try {
      const response = await uploadResumes(formData);
      setResumes([...resumes, ...response.data.resumes]);
      setMessage(`✓ ${response.data.resumes.length} resumes uploaded successfully!`);
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(`✗ Upload failed: ${error.response?.data?.error || error.message}`);
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setUploading(false);
    }
  }, [resumes]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
    },
  });

  const handleMatch = async () => {
    if (!jobDescription.trim()) {
      setMessage('✗ Please enter a job description');
      return;
    }

    if (resumes.length === 0) {
      setMessage('✗ Please upload resumes first');
      return;
    }

    setLoading(true);
    try {
      const response = await batchMatchResumes(jobDescription);
      setMatches(response.data.results);
      setActiveTab('results');
      setMessage(`✓ Matched ${response.data.results.length} candidates!`);
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      setMessage(`✗ Matching failed: ${error.response?.data?.error || error.message}`);
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteResume(id);
      setResumes(resumes.filter((r) => r._id !== id));
      setMessage('✓ Resume deleted');
      setTimeout(() => setMessage(''), 2000);
    } catch (error) {
      setMessage('✗ Delete failed');
      setTimeout(() => setMessage(''), 2000);
    }
  };

  const refreshResumes = async () => {
    try {
      const response = await getResumes();
      setResumes(response.data);
    } catch (error) {
      console.error('Failed to load resumes:', error);
    }
  };

  React.useEffect(() => {
    refreshResumes();
  }, []);

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <div className="logo-section">
            <Zap className="logo-icon" />
            <h1>Resume Screener AI</h1>
          </div>
          <p className="tagline">Intelligent Resume Matching Powered by Gemini</p>
        </div>
      </header>

      {/* Message Alert */}
      {message && (
        <div className={`message ${message.includes('✓') ? 'success' : 'error'}`}>
          {message.includes('✓') ? (
            <CheckCircle size={20} />
          ) : (
            <AlertCircle size={20} />
          )}
          <span>{message}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="main-container">
        {/* Sidebar */}
        <div className="sidebar">
          <div className="tabs-list">
            <button
              className={`tab-button ${activeTab === 'upload' ? 'active' : ''}`}
              onClick={() => setActiveTab('upload')}
            >
              <Upload size={20} />
              <span>Upload</span>
            </button>
            <button
              className={`tab-button ${activeTab === 'resumes' ? 'active' : ''}`}
              onClick={() => setActiveTab('resumes')}
            >
              <Users size={20} />
              <span>Resumes ({resumes.length})</span>
            </button>
            <button
              className={`tab-button ${activeTab === 'results' ? 'active' : ''}`}
              onClick={() => setActiveTab('results')}
            >
              <Star size={20} />
              <span>Results ({matches.length})</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="content-area">
          {/* Upload Tab */}
          {activeTab === 'upload' && (
            <div className="tab-content">
              <h2>Upload Resumes</h2>

              {/* Dropzone */}
              <div
                {...getRootProps()}
                className={`dropzone ${isDragActive ? 'active' : ''} ${
                  uploading ? 'loading' : ''
                }`}
              >
                <input {...getInputProps()} />
                {uploading ? (
                  <>
                    <Loader className="spinner" />
                    <p>Uploading and parsing resumes...</p>
                  </>
                ) : isDragActive ? (
                  <>
                    <Upload size={48} />
                    <p>Drop resumes here...</p>
                  </>
                ) : (
                  <>
                    <Upload size={48} />
                    <p>Drag & drop resumes here, or click to select</p>
                    <span className="dropzone-hint">
                      Supports PDF and TXT files (up to 50 files)
                    </span>
                  </>
                )}
              </div>

              {/* Job Description Input */}
              <div className="job-section">
                <h3>Job Description</h3>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description here..."
                  rows="8"
                  className="job-textarea"
                />

                <button
                  onClick={handleMatch}
                  disabled={loading || resumes.length === 0}
                  className="match-button"
                >
                  {loading ? (
                    <>
                      <Loader className="spinner" size={20} />
                      Matching...
                    </>
                  ) : (
                    <>
                      <Send size={20} />
                      Match All Resumes
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Resumes Tab */}
          {activeTab === 'resumes' && (
            <div className="tab-content">
              <h2>Uploaded Resumes</h2>
              {resumes.length === 0 ? (
                <div className="empty-state">
                  <p>No resumes uploaded yet. Upload some to get started!</p>
                </div>
              ) : (
                <div className="resumes-grid">
                  {resumes.map((resume) => (
                    <div key={resume._id} className="resume-card">
                      <div className="resume-header">
                        <h4>{resume.fileName}</h4>
                        <button
                          onClick={() => handleDelete(resume._id)}
                          className="delete-btn"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <div className="resume-info">
                        {resume.parsedData?.name && (
                          <p>
                            <strong>Name:</strong> {resume.parsedData.name}
                          </p>
                        )}
                        {resume.parsedData?.email && (
                          <p>
                            <strong>Email:</strong> {resume.parsedData.email}
                          </p>
                        )}
                        {resume.parsedData?.skills?.length > 0 && (
                          <p>
                            <strong>Skills:</strong>{' '}
                            {resume.parsedData.skills.slice(0, 3).join(', ')}
                            {resume.parsedData.skills.length > 3
                              ? '...'
                              : ''}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Results Tab */}
          {activeTab === 'results' && (
            <div className="tab-content">
              <h2>Matching Results</h2>
              {matches.length === 0 ? (
                <div className="empty-state">
                  <p>No matches yet. Upload resumes and run matching!</p>
                </div>
              ) : (
                <div className="results-list">
                  {matches.map((match, idx) => (
                    <div key={idx} className="result-card">
                      <div className="result-header">
                        <div>
                          <h3>{match.fileName}</h3>
                          {match.candidateName && (
                            <p className="candidate-name">{match.candidateName}</p>
                          )}
                        </div>
                        <div className="score-badge">
                          <span className="score">{match.score}</span>
                          <span className="label">/10</span>
                        </div>
                      </div>

                      <div className="result-body">
                        <div className="result-section">
                          <h4>Justification</h4>
                          <p>{match.justification}</p>
                        </div>

                        {match.matchedSkills?.length > 0 && (
                          <div className="result-section">
                            <h4>Matched Skills</h4>
                            <div className="tags">
                              {match.matchedSkills.map((skill, i) => (
                                <span key={i} className="tag matched">
                                  ✓ {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {match.missingSkills?.length > 0 && (
                          <div className="result-section">
                            <h4>Missing Skills</h4>
                            <div className="tags">
                              {match.missingSkills.map((skill, i) => (
                                <span key={i} className="tag missing">
                                  ✗ {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {match.strengths?.length > 0 && (
                          <div className="result-section">
                            <h4>Strengths</h4>
                            <ul className="list">
                              {match.strengths.map((strength, i) => (
                                <li key={i}>{strength}</li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {match.recommendations?.length > 0 && (
                          <div className="result-section">
                            <h4>Recommendations</h4>
                            <ul className="list">
                              {match.recommendations.map((rec, i) => (
                                <li key={i}>{rec}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;