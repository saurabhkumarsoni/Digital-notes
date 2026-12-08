const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4200;

const distPath = path.join(__dirname, 'dist/notes-ui/browser');

// Serve static files from dist/notes-ui/browser
app.use(express.static(distPath));

// Handle SPA routing - serve index.csr.html for all routes
app.use((req, res) => {
  res.sendFile(path.join(distPath, 'index.csr.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
