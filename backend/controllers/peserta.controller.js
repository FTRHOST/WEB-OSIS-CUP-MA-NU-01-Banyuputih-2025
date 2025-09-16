
const pool = require('../config/db');

exports.getAllPeserta = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM peserta ORDER BY id DESC');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching peserta data', error: error.message });
    }
};

exports.createPeserta = async (req, res) => {
    try {
        const { nama, kelas, lomba, kategori, noHp } = req.body;
        
        const [existing] = await pool.query('SELECT * FROM peserta WHERE kelas = ? AND lomba = ?', [kelas, lomba]);
        if(existing.length > 0) {
            return res.status(409).json({ message: `Kelas ${kelas} sudah terdaftar pada lomba ${lomba}.`});
        }

        const newPeserta = { nama, kelas, lomba, kategori, noHp };
        const [result] = await pool.query('INSERT INTO peserta SET ?', newPeserta);
        const [newRow] = await pool.query('SELECT * FROM peserta WHERE id = ?', [result.insertId]);
        res.status(201).json(newRow[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error creating peserta', error: error.message });
    }
};

exports.updatePeserta = async (req, res) => {
    try {
        const { id } = req.params;
        const { nama, kelas, lomba, kategori, noHp } = req.body;
        
        const [existing] = await pool.query('SELECT * FROM peserta WHERE kelas = ? AND lomba = ? AND id != ?', [kelas, lomba, id]);
        if(existing.length > 0) {
            return res.status(409).json({ message: `Kelas ${kelas} sudah terdaftar pada lomba ${lomba}.`});
        }
        
        const updatedPeserta = { nama, kelas, lomba, kategori, noHp };
        await pool.query('UPDATE peserta SET ? WHERE id = ?', [updatedPeserta, id]);
        const [updatedRow] = await pool.query('SELECT * FROM peserta WHERE id = ?', [id]);
        res.json(updatedRow[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error updating peserta', error: error.message });
    }
};

exports.deletePeserta = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM peserta WHERE id = ?', [id]);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Error deleting peserta', error: error.message });
    }
};

exports.acakNomorUndi = async (req, res) => {
    const { lomba } = req.body;
    if (!lomba) {
        return res.status(400).json({ message: 'Nama lomba is required.' });
    }
    
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // Reset nomor undi for the specific lomba
        await connection.query('UPDATE peserta SET nomorUndi = NULL WHERE lomba = ?', [lomba]);

        // Get participants for the lomba
        const [pesertaLombaIni] = await connection.query('SELECT * FROM peserta WHERE lomba = ?', [lomba]);

        // Fisher-Yates (aka Knuth) Shuffle
        let array = [...pesertaLombaIni];
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        
        // Assign new numbers and update
        const updatePromises = array.map((p, index) => {
            return connection.query('UPDATE peserta SET nomorUndi = ? WHERE id = ?', [index + 1, p.id]);
        });
        
        await Promise.all(updatePromises);
        await connection.commit();

        const [updatedPeserta] = await pool.query('SELECT * FROM peserta');
        res.json(updatedPeserta);
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ message: 'Error shuffling numbers', error: error.message });
    } finally {
        connection.release();
    }
};
