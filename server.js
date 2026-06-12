const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/talks', (req, res) => {
    const talksPath = path.join(__dirname, 'data', 'talks.json');
    fs.readFile(talksPath, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to read talks data' });
        }
        res.json(JSON.parse(data));
    });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
