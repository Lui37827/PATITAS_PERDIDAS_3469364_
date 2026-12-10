const express = require('express');
const verifyToken = require('../middlewares/verificarToken');
const { dashboard } = require('../controllers/admin.controller');

const router = express.Router();

router.get('/dashboard', verifyToken, (req, res, next) => {
  if (req.usuario?.rol !== 'admin') {
    return res.status(403).json({ mensaje: 'Se requieren permisos de administrador.' });
  }
  return next();
}, dashboard);

module.exports = router;
