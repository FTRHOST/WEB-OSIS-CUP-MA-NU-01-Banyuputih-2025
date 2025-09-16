
const pool = require('../config/db');
const { kelasList } = require('../data/seedData');

exports.getKelasList = (req, res) => {
    res.json(kelasList);
};

exports.getKlasemen = async (req, res) => {
    try {
        const [lombaWithWinners] = await pool.query("SELECT pemenang FROM lomba WHERE JSON_LENGTH(pemenang) > 0");

        const klasemenMap = {};

        lombaWithWinners.forEach(lomba => {
            const pemenang = JSON.parse(lomba.pemenang);
            pemenang.forEach(p => {
                if (!klasemenMap[p.kelas]) {
                    klasemenMap[p.kelas] = { kelas: p.kelas, emas: 0, perak: 0, perunggu: 0 };
                }
                if (p.peringkat === 1) klasemenMap[p.kelas].emas++;
                if (p.peringkat === 2) klasemenMap[p.kelas].perak++;
                if (p.peringkat === 3) klasemenMap[p.kelas].perunggu++;
            });
        });

        res.json(Object.values(klasemenMap));

    } catch (error) {
        res.status(500).json({ message: 'Error calculating klasemen', error: error.message });
    }
};
