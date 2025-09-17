
const pool = require('../config/db');
const { dataLomba, dataPeserta, dataUsers } = require('../data/seedData');
const bcrypt = require('bcryptjs');

const createTablesQueries = [
    `CREATE TABLE IF NOT EXISTS settings (
        id INT PRIMARY KEY DEFAULT 1,
        logo MEDIUMTEXT,
        points JSON
    );`,
    `CREATE TABLE IF NOT EXISTS lomba (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(255) NOT NULL,
        kategori ENUM('Olahraga', 'Seni') NOT NULL,
        icon VARCHAR(255),
        isTeam BOOLEAN DEFAULT false,
        tanggal DATE,
        jam TIME,
        tempat VARCHAR(255),
        juriWasit JSON,
        pemenang JSON,
        koordinatorId INT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS peserta (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nama VARCHAR(255) NOT NULL,
        kelas VARCHAR(50) NOT NULL,
        lomba VARCHAR(255) NOT NULL,
        kategori ENUM('Olahraga', 'Seni') NOT NULL,
        noHp VARCHAR(20),
        nomorUndi INT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'koordinator') NOT NULL,
        namaLengkap VARCHAR(255),
        lombaKoordinatorIds JSON
    );`
];

async function initializeDatabase() {
    let connection;
    try {
        connection = await pool.getConnection();
        console.log("Connected to the database.");

        for (const query of createTablesQueries) {
            await connection.query(query);
        }
        console.log("Tables created or already exist.");

        // Seed settings
        const [settingsRows] = await connection.query('SELECT COUNT(*) as count FROM settings');
        if (settingsRows[0].count === 0) {
            const defaultSettings = {
                logo: null,
                points: { emas: 5, perak: 3, perunggu: 1 }
            };
            await connection.query('INSERT INTO settings (id, logo, points) VALUES (1, ?, ?)', [defaultSettings.logo, JSON.stringify(defaultSettings.points)]);
            console.log("Default settings seeded.");
        }

        // Seed lomba
        const [lombaRows] = await connection.query('SELECT COUNT(*) as count FROM lomba');
        if (lombaRows[0].count === 0) {
            const lombaPromises = dataLomba.map(l => {
                return connection.query(
                    'INSERT INTO lomba (id, nama, kategori, icon, isTeam, tanggal, jam, tempat, juriWasit, pemenang) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                    [l.id, l.nama, l.kategori, l.icon, l.isTeam, l.tanggal, l.jam, l.tempat, JSON.stringify(l.juriWasit), JSON.stringify(l.pemenang)]
                );
            });
            await Promise.all(lombaPromises);
            console.log("Lomba data seeded.");
        }
        
        // Seed peserta
        const [pesertaRows] = await connection.query('SELECT COUNT(*) as count FROM peserta');
        if (pesertaRows[0].count === 0) {
             const lombaData = (await connection.query('SELECT id, nama, kategori FROM lomba'))[0];
             const lombaMap = lombaData.reduce((map, obj) => {
                map[obj.nama] = { id: obj.id, kategori: obj.kategori };
                return map;
            }, {});

            const pesertaPromises = dataPeserta.map(p => {
                const lombaInfo = lombaMap[p.lomba];
                return connection.query(
                    'INSERT INTO peserta (id, nama, kelas, lomba, kategori, noHp) VALUES (?, ?, ?, ?, ?, ?)',
                    [p.id, p.nama, p.kelas, p.lomba, lombaInfo.kategori, p.noHp]
                );
            });
            await Promise.all(pesertaPromises);
            console.log("Peserta data seeded.");
        }

        // Seed users
        const [userRows] = await connection.query('SELECT COUNT(*) as count FROM users');
        if (userRows[0].count === 0) {
            const userPromises = dataUsers.map(async (u) => {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(u.password, salt);
                return connection.query(
                    'INSERT INTO users (id, username, password, role, namaLengkap, lombaKoordinatorIds) VALUES (?, ?, ?, ?, ?, ?)',
                    [u.id, u.username, hashedPassword, u.role, u.namaLengkap, JSON.stringify(u.lombaKoordinatorIds)]
                );
            });
            await Promise.all(userPromises);
            console.log("User data seeded with hashed passwords.");
        } else {
            // If users exist, ensure admin password is correct to prevent lockouts
            const adminUser = dataUsers.find(u => u.id === 1);
            if (adminUser) {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(adminUser.password, salt);
                await connection.query('UPDATE users SET password = ? WHERE id = 1', [hashedPassword]);
                console.log("Admin user password has been reset to the default in the seed data.");
            }
        }
        
    } catch (error) {
        console.error("Error initializing database:", error);
    } finally {
        if (connection) {
            connection.release();
            console.log("Database connection released.");
        }
    }
}

module.exports = initializeDatabase;
