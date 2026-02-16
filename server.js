
const express = require('express');
const path = require('path');
const app = express();

// Cloud Run provides the port via the PORT environment variable
const port = process.env.PORT || 8080;

// Serve static files from the current directory
app.use(express.static(__dirname));

// Handle client-side routing by serving index.html for all non-file requests
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`India AI Impact Browser server listening on port ${port}`);
});
