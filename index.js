const express = require('express');
const db = require('./db');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();
app.use(express.json());

// GET all teachers
app.get('/teachers', (req, res) => {
    db.query('SELECT id, name, email, created_at FROM teachers', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// REGISTER new teacher
app.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: "All fields required!" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = "INSERT INTO teachers (name, email, password) VALUES (?, ?, ?)";

    db.query(sql, [name, email, hashedPassword], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: "Email already exists!" });
            return res.status(500).json({ error: err.message });
        }
        res.json({ message: "Teacher registered successfully!", id: result.insertId });
    });
});

// LOGIN teacher
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    db.query('SELECT * FROM teachers WHERE email = ? AND password=?', [email, password], async (err, results) => {
        if (err || results.length === 0) return res.status(401).json({ error: "Invalid email or password" });
        const teacher = results[0];
        const match = await bcrypt.compare(password, teacher.password);
        if (!match) return res.status(401).json({ error: "Invalid email or password" });

        res.json({
            message: "Login successful!",
            teacher: { id: teacher.id, name: teacher.name, email: teacher.email }
        });
    });
});

// UPDATE teacher
app.put('/teachers/:id', async (req, res) => {
    const { id } = req.params;
    const { name, email, password } = req.body;

    let fields = [];
    let values = [];

    if (name) { fields.push('name = ?'); values.push(name); }
    if (email) { fields.push('email = ?'); values.push(email); }
    if (password) {
        const hashed = await bcrypt.hash(password, 10);
        fields.push('password = ?'); values.push(hashed);
    }

    if (fields.length === 0) return res.status(400).json({ error: "Nothing to update" });

    values.push(id);
    const sql = `UPDATE teachers SET ${fields.join(', ')} WHERE id = ?`;

    db.query(sql, values, (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ error: "Teacher not found" });
        res.json({ message: "Teacher updated!" });
    });
});

// DELETE teacher
app.delete('/teachers/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM teachers WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        if (result.affectedRows === 0) return res.status(404).json({ error: "Teacher not found" });
        res.json({ message: "Teacher deleted!" });
    });
});

// Home page
app.get('/', (req, res) => {
    res.send(`
    <h1>Teachers Management System</h1>
    <h2>Live on Hostinger VPS</h2>
    <p>Server IP: 72.61.170.208</p>
    <hr>
    <h3>APIs:</h3>
    <ul>
      <li><a href="/teachers">GET /teachers</a> → All teachers</li>
      <li>POST /register → {"name":"Rahul Sir","email":"rahul@gmail.com","password":"123456"}</li>
      <li>POST /login → {"email":"rahul@gmail.com","password":"123456"}</li>
      <li>PUT /teachers/1 → Update</li>
      <li>DELETE /teachers/1 → Delete</li>
    </ul>
  `);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Teachers App LIVE → http://72.61.170.208:${PORT}`);
});