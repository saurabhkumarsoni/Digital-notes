const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 4200;
const API_URL = process.env.API_URL || 'http://localhost:5000';

const distPath = path.join(__dirname, 'dist/notes-ui/browser');

// Serve static files from dist/notes-ui/browser
app.use(express.static(distPath));

// Handle SPA routing - serve index.csr.html with injected API URL
app.use((req, res) => {
  const indexPath = path.join(distPath, 'index.csr.html');
  let html = fs.readFileSync(indexPath, 'utf8');

  // Inject API URL into the HTML
  const script = `<script>window.ENV_API_URL = '${API_URL}';</script>`;
  html = html.replace('</head>', `${script}</head>`);

  res.send(html);
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API URL: ${API_URL}`);
});
