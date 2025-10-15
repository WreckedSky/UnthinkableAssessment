import axios from 'axios';

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
});

export const uploadResumes = (formData) => API.post('/resumes/upload', formData);
export const getResumes = () => API.get('/resumes');
export const matchResume = (resumeId, jobDescription) =>
  API.post('/resumes/match', { resumeId, jobDescription });
export const batchMatchResumes = (jobDescription) =>
  API.post('/resumes/match-batch', { jobDescription });
export const deleteResume = (id) => API.delete(`/resumes/${id}`);

export default API;