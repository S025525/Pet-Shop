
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


// POST - Add a new pet
app.post('/api/pets', (req, res) => {
    const { name, type, age, price, available } = req.body;

    if (!name || !type || !Number.isInteger(age) || age < 0 ||
        typeof price !== 'number' || price < 0) {
        return res.status(400).json({ error: 'Invalid pet details' });
    }

    const sql = `INSERT INTO pets (name, type, age, price, available)
                 VALUES (?, ?, ?, ?, ?)`;

    db.run(sql, [name.trim(), type.trim(), age, price, available === 0 ? 0 : 1],
        function (err) {
            if (err) {
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ id: this.lastID, name, type, age, price, available: available === 0 ? 0 : 1 });
        }
    );
});

// PUT - Update an existing pet
app.put('/api/pets/:id', (req, res) => {
    const id = Number(req.params.id);
    const { name, type, age, price, available } = req.body;

    if (!Number.isInteger(id) || id <= 0 ||
        typeof name !== 'string' || !name.trim() ||
        typeof type !== 'string' || !type.trim() ||
        !Number.isInteger(age) || age < 0 ||
        typeof price !== 'number' || price < 0 ||
        ![0, 1].includes(available)) {
        return res.status(400).json({ error: 'Invalid pet details or ID' });
    }

    const sql = `UPDATE pets
                 SET name = ?, type = ?, age = ?, price = ?, available = ?
                 WHERE id = ?`;

    db.run(sql, [name.trim(), type.trim(), age, price, available, id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Pet not found' });
        }
        res.json({ message: 'Pet updated successfully' });
    });
});

// DELETE - Remove a pet
app.delete('/api/pets/:id', (req, res) => {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid pet ID' });
    }

    db.run('DELETE FROM pets WHERE id = ?', [id], function (err) {
        if (err) {
            return res.status(500).json({ error: err.message });
        }
        if (this.changes === 0) {
            return res.status(404).json({ error: 'Pet not found' });
        }
        res.json({ message: 'Pet deleted successfully' });
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`Pet Shop Manager running at http://localhost:${PORT}`);
});