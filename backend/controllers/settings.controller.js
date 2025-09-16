
const pool = require('../config/db');

const parseSettings = (settings) => ({
    ...settings,
    points: typeof settings.points === 'string' ? JSON.parse(settings.points) : settings.points,
});

exports.getSettings = async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM settings WHERE id = 1');
        if (rows.length > 0) {
            res.json(parseSettings(rows[0]));
        } else {
            res.status(404).json({ message: 'Settings not found.' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error fetching settings', error: error.message });
    }
};

exports.updateSettings = async (req, res) => {
    try {
        const { logo, points } = req.body;
        
        const currentSettings = (await pool.query('SELECT * FROM settings WHERE id = 1'))[0][0];

        const newSettings = {
            logo: logo !== undefined ? logo : currentSettings.logo,
            points: points ? JSON.stringify(points) : currentSettings.points,
        };
        
        await pool.query('UPDATE settings SET ? WHERE id = 1', [newSettings]);
        
        const [updatedRow] = await pool.query('SELECT * FROM settings WHERE id = 1');
        res.json(parseSettings(updatedRow[0]));
    } catch (error) {
        res.status(500).json({ message: 'Error updating settings', error: error.message });
    }
};
