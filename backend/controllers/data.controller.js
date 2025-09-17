
const pool = require('../config/db');
const { kelasList } = require('../data/seedData');

// Helper to parse JSON fields from DB
const parseJsonFields = (item, fields) => {
    const newItem = { ...item };
    fields.forEach(field => {
        if (newItem[field] && typeof newItem[field] === 'string') {
            try {
                newItem[field] = JSON.parse(newItem[field]);
            } catch (e) {
                console.error(`Could not parse JSON for field ${field}`, e);
                newItem[field] = []; // Default to empty array on parse error
            }
        }
    });
    return newItem;
};

// Main function to get all initial data
exports.getAllData = async (req, res) => {
    try {
        const [lomba] = await pool.query('SELECT * FROM lomba ORDER BY tanggal, jam');
        const [peserta] = await pool.query('SELECT * FROM peserta');
        // IMPORTANT: Do not select password hash
        const [users] = await pool.query('SELECT id, username, role, namaLengkap, lombaKoordinatorIds FROM users');

        res.json({
            lomba: lomba.map(l => parseJsonFields(l, ['juriWasit', 'pemenang'])),
            peserta: peserta,
            users: users.map(u => parseJsonFields(u, ['lombaKoordinatorIds'])),
            kelasList: kelasList,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching all data', error: error.message });
    }
};

// Function to synchronize leaderboard data
exports.syncKlasemen = async (req, res) => {
    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();

        const [lombaList] = await connection.query('SELECT id, pemenang FROM lomba');
        const [pesertaList] = await connection.query('SELECT nama, kelas FROM peserta');

        const existingPeserta = new Set(pesertaList.map(p => `${p.nama.toUpperCase()}-${p.kelas}`));
        let hasChanges = false;

        for (const lomba of lombaList) {
            if (lomba.pemenang && typeof lomba.pemenang === 'string') {
                try {
                    let pemenangArray = JSON.parse(lomba.pemenang);
                    if (!Array.isArray(pemenangArray) || pemenangArray.length === 0) {
                        continue;
                    }

                    const validPemenang = pemenangArray.filter(p => {
                        return existingPeserta.has(`${p.nama.toUpperCase()}-${p.kelas}`);
                    });

                    if (validPemenang.length !== pemenangArray.length) {
                        hasChanges = true;
                        await connection.query('UPDATE lomba SET pemenang = ? WHERE id = ?', [JSON.stringify(validPemenang), lomba.id]);
                    }
                } catch (e) {
                    console.error(`Error parsing pemenang JSON for lomba ID ${lomba.id}:`, e);
                }
            }
        }

        await connection.commit();
        res.status(200).json({ message: 'Klasemen synchronized successfully.', hasChanges });

    } catch (error) {
        if (connection) await connection.rollback();
        res.status(500).json({ message: 'Error synchronizing klasemen', error: error.message });
    } finally {
        if (connection) connection.release();
    }
};
