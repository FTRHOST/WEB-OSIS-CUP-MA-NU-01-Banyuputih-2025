
const express = require('express');
const router = express.Router();

const lombaController = require('../controllers/lomba.controller');
const pesertaController = require('../controllers/peserta.controller');
const userController = require('../controllers/user.controller');
const settingsController = require('../controllers/settings.controller');
const dataController = require('../controllers/data.controller');

// --- Main Data Route ---
router.get('/data', dataController.getAllData);
router.post('/klasemen/sync', dataController.syncKlasemen);


// --- Settings Routes ---
router.get('/settings', settingsController.getSettings);
router.post('/settings', settingsController.updateSettings);

// --- Auth Routes ---
router.post('/login', userController.login);

// --- User Routes ---
router.get('/users', userController.getAllUsers);
router.post('/users', userController.createUser);
router.put('/users/:id', userController.updateUser);
router.delete('/users/:id', userController.deleteUser);

// --- Lomba Routes ---
router.get('/lomba', lombaController.getAllLomba);
router.post('/lomba', lombaController.createLomba);
router.put('/lomba/:id', lombaController.updateLomba);
router.put('/lomba/:id/juara', lombaController.updateJuara);
router.delete('/lomba/:id', lombaController.deleteLomba);

// --- Peserta Routes ---
router.get('/peserta', pesertaController.getAllPeserta);
router.post('/peserta', pesertaController.createPeserta);
router.post('/peserta/acak-undi', pesertaController.acakNomorUndi);
router.put('/peserta/:id', pesertaController.updatePeserta);
router.delete('/peserta/:id', pesertaController.deletePeserta);


module.exports = router;
