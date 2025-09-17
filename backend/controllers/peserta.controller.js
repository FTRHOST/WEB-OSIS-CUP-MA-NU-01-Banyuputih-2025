
const pool = require('../config/db');

exports.getAllPeserta = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM peserta');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching peserta data', error: error.message });
    }
};

exports.createPeserta = async (req, res) => {
    try {
        const { nama, kelas, lomba, kategori, noHp } = req.body;
        const newPeserta = { nama, kelas, lomba, kategori, noHp };

        // Check for existing registration
        const [existing] = await pool.query(
            'SELECT * FROM peserta WHERE kelas = ? AND lomba = ?',
            [kelas, lomba]
        );
        if (existing.length > 0) {
            return res.status(409).json({ message: `Kelas ${kelas} sudah terdaftar di lomba ${lomba}.` });
        }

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
        const updatedPeserta = { nama, kelas, lomba, kategori, noHp };

        await pool.query('UPDATE peserta SET ? WHERE id = ?', [updatedPeserta, id]);
        const [updatedRow] = await pool.query('SELECT * FROM peserta WHERE id = ?', [id]);
        res.json(updatedRow[0]);
    } catch (error) {
        res.status(500).json({ message: 'Error updating peserta', error: error.message });
    }
};

exports.deletePeserta = async (req, res) => {
    let connection;
    try {
        const { id } = req.params;

        connection = await pool.getConnection();
        await connection.beginTransaction();

        // Find the participant to be deleted to get their name and class
        const [pesertaRows] = await connection.query('SELECT nama, kelas FROM peserta WHERE id = ?', [id]);
        if (pesertaRows.length === 0) {
            await connection.rollback();
            return res.status(404).json({ message: 'Peserta tidak ditemukan.' });
        }
        const { nama, kelas } = pesertaRows[0];

        // Find all competitions
        const [lombaList] = await connection.query('SELECT id, pemenang FROM lomba');

        // Clean up the 'pemenang' field in the 'lomba' table
        for (const lomba of lombaList) {
            if (lomba.pemenang && typeof lomba.pemenang === 'string') {
                try {
                    let pemenangArray = JSON.parse(lomba.pemenang);
                    const newPemenangArray = pemenangArray.filter(p => !(p.nama.toUpperCase() === nama.toUpperCase() && p.kelas === kelas));
                    
                    if (newPemenangArray.length < pemenangArray.length) {
                        await connection.query('UPDATE lomba SET pemenang = ? WHERE id = ?', [JSON.stringify(newPemenangArray), lomba.id]);
                    }
                } catch(e) {
                    console.error(`Error processing pemenang for lomba ID ${lomba.id}: ${e.message}`);
                }
            }
        }
        
        // Finally, delete the participant
        await connection.query('DELETE FROM peserta WHERE id = ?', [id]);
        
        await connection.commit();
        res.status(204).send();

    } catch (error) {
        if (connection) await connection.rollback();
        res.status(500).json({ message: 'Error deleting peserta', error: error.message });
    } finally {
        if (connection) connection.release();
    }
};

exports.acakNomorUndi = async (req, res) => {
    try {
        const { lomba } = req.body;
        if (!lomba) {
            return res.status(400).json({ message: 'Nama lomba diperlukan.' });
        }

        // Fetch participants for the specific competition
        const [pesertaLomba] = await pool.query('SELECT id FROM peserta WHERE lomba = ?', [lomba]);
        if (pesertaLomba.length === 0) {
            return res.status(404).json({ message: 'Tidak ada peserta ditemukan untuk lomba ini.' });
        }

        // Shuffle the participants
        const shuffledPeserta = pesertaLomba.sort(() => 0.5 - Math.random());

        // Assign lottery numbers and update the database
        const updatePromises = shuffledPeserta.map((p, index) => {
            return pool.query('UPDATE peserta SET nomorUndi = ? WHERE id = ?', [index + 1, p.id]);
        });
        await Promise.all(updatePromises);
        
        // Fetch the updated participants to return them
        const [updatedPeserta] = await pool.query('SELECT * FROM peserta WHERE lomba = ?', [lomba]);
        res.json(updatedPeserta);

    } catch (error) {
        res.status(500).json({ message: 'Error shuffling lottery numbers', error: error.message });
    }
};
