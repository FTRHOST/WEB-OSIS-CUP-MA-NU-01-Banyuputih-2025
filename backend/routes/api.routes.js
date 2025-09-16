
const express = require('express');
const router = express.Router();

const lombaController = require('../controllers/lomba.controller');
const pesertaController = require('../controllers/peserta.controller');
const userController = require('../controllers/user.controller');
const dataController = require('../controllers/data.controller');
const settingsController = require('../controllers/settings.controller');

// Lomba routes
router.get('/lomba', lombaController.getAllLomba);
router.post('/lomba', lombaController.createLomba);
router.put('/lomba/:id', lombaController.updateLomba);
router.put('/lomba/:id/juara', lombaController.updateJuara);
router.delete('/lomba/:id', lombaController.deleteLomba);

// Peserta routes
router.get('/peserta', pesertaController.getAllPeserta);
router.post('/peserta', pesertaController.createPeserta);
router.put('/peserta/:id', pesertaController.updatePeserta);
router.delete('/peserta/:id', pesertaController.deletePeserta);
router.post('/peserta/acak-undi', pesertaController.acakNomorUndi);

// User routes
router.post('/login', userController.login);
router.get('/users', userController.getAllUsers);
router.post('/users', userController.createUser);
router.put('/users/:id', userController.updateUser);

// Data routes (for combined or static-like data)
router.get('/kelas', dataController.getKelasList);
router.get('/klasemen', dataController.getKlasemen);

// Settings routes
router.get('/settings', settingsController.getSettings);
router.post('/settings', settingsController.updateSettings);

module.exports = router;
