// Placeholder backend for future extensibility
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3001;

app.get('/', (req, res) => {
  res.send('Backend placeholder. All logic is client-side.');
});

app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
});
