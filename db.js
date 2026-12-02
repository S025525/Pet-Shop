
const sqlite3 = require('sqlite3').verbose();

// Connect to the pets database
const db = new sqlite3.Database('./pets.db');

// Create the pets table
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS pets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            type TEXT NOT NULL,
            age INTEGER NOT NULL,
            price REAL NOT NULL,
            available INTEGER NOT NULL DEFAULT 1
        )
    `);

    // Add sample pets
    db.run(
        `INSERT INTO pets (name, type, age, price, available)
         SELECT 'Bella', 'Dog', 3, 250, 1
         WHERE NOT EXISTS (SELECT 1 FROM pets WHERE name = 'Bella')`
    );

    db.run(
        `INSERT INTO pets (name, type, age, price, available)
         SELECT 'Milo', 'Cat', 2, 150, 1
         WHERE NOT EXISTS (SELECT 1 FROM pets WHERE name = 'Milo')`
    );
});

db.close((err) => {
    if (err) {
        console.error(err.message);
    } else {
        console.log('Pets database created successfully.');
    }
});
