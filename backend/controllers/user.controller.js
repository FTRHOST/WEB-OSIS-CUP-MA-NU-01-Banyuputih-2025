const pool = require('../config/db');
const bcrypt = require('bcryptjs');

const parseUser = (user) => ({
    ...user,
    lombaKoordinatorIds: typeof user.lombaKoordinatorIds === 'string' ? JSON.parse(user.lombaKoordinatorIds) : user.lombaKoordinatorIds,
});

// Helper function to remove password from user object before sending
const sanitizeUser = (user) => {
    const { password, ...sanitized } = user;
    return parseUser(sanitized);
};

exports.login = async (req, res) => {
    try {
        const { username, password } = req.body;
        const [rows] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Username atau password salah.' });
        }
        
        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (isMatch) {
            res.json(sanitizeUser(user));
        } else {
            res.status(401).json({ message: 'Username atau password salah.' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Server error during login', error: error.message });
    }
};

exports.getAllUsers = async (req, res) => {
    try {
        // Updated to not select password
        const [rows] = await pool.query('SELECT id, username, role, namaLengkap, lombaKoordinatorIds FROM users');
        res.json(rows.map(parseUser));
    } catch (error) {
        res.status(500).json({ message: 'Error fetching users', error: error.message });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { username, password, role, namaLengkap, lombaKoordinatorIds } = req.body;
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        
        const newUser = {
            username, 
            password: hashedPassword, 
            role, 
            namaLengkap,
            lombaKoordinatorIds: JSON.stringify(lombaKoordinatorIds || [])
        };
        const [result] = await pool.query('INSERT INTO users SET ?', newUser);
        const [newRow] = await pool.query('SELECT id, username, role, namaLengkap, lombaKoordinatorIds FROM users WHERE id = ?', [result.insertId]);
        res.status(201).json(parseUser(newRow[0]));
    } catch (error) {
         if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Username sudah digunakan.' });
        }
        res.status(500).json({ message: 'Error creating user', error: error.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, namaLengkap, lombaKoordinatorIds } = req.body; // Password and username are not updatable here
        const updatedUser = {
            role, namaLengkap,
            lombaKoordinatorIds: JSON.stringify(lombaKoordinatorIds || [])
        };
        await pool.query('UPDATE users SET ? WHERE id = ?', [updatedUser, id]);
        const [updatedRow] = await pool.query('SELECT id, username, role, namaLengkap, lombaKoordinatorIds FROM users WHERE id = ?', [id]);
        res.json(parseUser(updatedRow[0]));
    } catch (error) {
        res.status(500).json({ message: 'Error updating user', error: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (parseInt(id, 10) === 1) {
            return res.status(403).json({ message: 'Administrator utama tidak dapat dihapus.' });
        }

        await pool.query('DELETE FROM users WHERE id = ?', [id]);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Error deleting user', error: error.message });
    }
};
