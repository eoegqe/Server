const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
app.use(cors());

// --------------------
// Ensure projects folder exists
// --------------------
const projectsDir = path.join(__dirname, 'projects');
if (!fs.existsSync(projectsDir)) fs.mkdirSync(projectsDir);

// --------------------
// Multer configuration for project uploads
// --------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, projectsDir),
  filename: (req, file, cb) => cb(null, file.originalname)
});
const upload = multer({ storage });

// --------------------
// Routes
// --------------------

// Upload a project
app.post('/upload-project', upload.single('project'), (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No project uploaded' });
    res.json({ message: 'Project uploaded successfully', filename: req.file.originalname });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during upload' });
  }
});

// List all projects
app.get('/projects', (req, res) => {
  try {
    fs.readdir(projectsDir, (err, files) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ projects: files });
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during listing' });
  }
});

// Download a project
app.get('/projects/:name', (req, res) => {
  try {
    const filePath = path.join(projectsDir, req.params.name);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Project not found' });
    res.sendFile(filePath);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error during download' });
  }
});

// --------------------
// Start server (Railway-ready)
// --------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Crash-proof cloud server running on port ${PORT}`));
