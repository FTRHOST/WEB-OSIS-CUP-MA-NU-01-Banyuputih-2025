
const pool = require('../config/db');

// Helper to parse JSON fields
const parseLomba = (lomba) => ({
    ...lomba,
    isTeam: !!lomba.isTeam,
    juriWasit: typeof lomba.juriWasit === 'string' ? JSON.parse(lomba.juriWasit) : lomba.juriWasit,
    pemenang: typeof lomba.pemenang === 'string' ? JSON.parse(lomba.pemenang) : lomba.pemenang,
    lombaKoordinatorIds: typeof lomba.lombaKoordinatorIds === 'string' ? JSON.parse(lomba.lombaKoordinatorIds) : lomba.lombaKoordinatorIds,
});

exports.getAllLomba = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM lomba ORDER BY tanggal, jam');
        res.json(rows.map(parseLomba));
    } catch (error) {
        res.status(500).json({ message: 'Error fetching lomba data', error: error.message });
    }
};

exports.createLomba = async (req, res) => {
    try {
        const { nama, kategori, icon, isTeam, tanggal, jam, tempat, juriWasit } = req.body;
        const newLomba = {
            nama, kategori, icon: icon || 'fa-medal', isTeam, tanggal, jam, tempat,
            juriWasit: JSON.stringify(juriWasit || []),
            pemenang: JSON.stringify([])
        };

        const [result] = await pool.query('INSERT INTO lomba SET ?', newLomba);
        const [newRow] = await pool.query('SELECT * FROM lomba WHERE id = ?', [result.insertId]);
        res.status(201).json(parseLomba(newRow[0]));
    } catch (error) {
        res.status(500).json({ message: 'Error creating lomba', error: error.message });
    }
};

exports.updateLomba = async (req, res) => {
    try {
        const { id } = req.params;
        const { nama, kategori, isTeam, tanggal, jam, tempat, juriWasit } = req.body;
        const updatedLomba = {
            nama, kategori, isTeam, tanggal, jam, tempat,
            juriWasit: JSON.stringify(juriWasit || []),
        };

        await pool.query('UPDATE lomba SET ? WHERE id = ?', [updatedLomba, id]);
        const [updatedRow] = await pool.query('SELECT * FROM lomba WHERE id = ?', [id]);
        res.json(parseLomba(updatedRow[0]));
    } catch (error) {
        res.status(500).json({ message: 'Error updating lomba', error: error.message });
    }
};

exports.updateJuara = async (req, res) => {
    try {
        const { id } = req.params;
        const { pemenang } = req.body;

        await pool.query('UPDATE lomba SET pemenang = ? WHERE id = ?', [JSON.stringify(pemenang || []), id]);
        const [updatedRow] = await pool.query('SELECT * FROM lomba WHERE id = ?', [id]);
        res.json(parseLomba(updatedRow[0]));
    } catch (error) {
        res.status(500).json({ message: 'Error updating juara', error: error.message });
    }
};

exports.deleteLomba = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM lomba WHERE id = ?', [id]);
        res.status(204).send();
    } catch (error) {
        res.status(500).json({ message: 'Error deleting lomba', error: error.message });
    }
};
