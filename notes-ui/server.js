const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 4200;

// Serve static files from dist/notes-ui/browser
app.use(express.static(path.join(__dirname, 'dist/notes-ui/browser')));

// Handle SPA routing - serve index.csr.html for all routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist/notes-ui/browser/index.csr.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
