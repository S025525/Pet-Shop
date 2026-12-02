
/*
 * server.js
 * Express server for the Pet Shop Manager application.
 * Provides routes to retrieve pets from the SQLite database.
 */

const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware to read JSON data
app.use(express.json());

// Serve the public folder
app.use(express.static(path.join(__dirname, 'public')));

// Connect to the database
const db = new sqlite3.Database('./pets.db');

// GET all pets
app.get('/api/pets', (req, res) => {
    db.all('SELECT * FROM pets', [], (err, rows) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        res.json(rows);
    });
});

// GET one pet by ID
app.get('/api/pets/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid pet ID' });
    }

    db.get('SELECT * FROM pets WHERE id = ?', [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: 'Pet not found' });
        }
        res.json(row);
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Pet Shop Manager running at http://localhost:${PORT}`);
});