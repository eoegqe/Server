const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const fetch = require('node-fetch'); // for self-ping if needed

const app = express();
app.use(cors());

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, file.originalname)
});
const upload = multer({ storage });

// --------------------
// Routes
// --------------------

// Upload a file
app.post('/upload', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ filename: req.file.originalname, message: 'Uploaded successfully' });
});

// List all uploaded files
app.get('/files', (req, res) => {
  fs.readdir(uploadDir, (err, files) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ files });
  });
});

// Download a file
app.get('/files/:filename', (req, res) => {
  const filePath = path.join(uploadDir, req.params.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'File not found' });
  res.sendFile(filePath);
});

// --------------------
// Keep-alive ping (optional)
// --------------------
const PORT = process.env.PORT || 3000;
setInterval(() => {
  fetch(`http://localhost:${PORT}`).catch(() => {}); // prevents server from idling
}, 5 * 60 * 1000); // every 5 minutes

// --------------------
// Start server
// --------------------
app.listen(PORT, () => console.log(`Open cloud server running on port ${PORT}`));