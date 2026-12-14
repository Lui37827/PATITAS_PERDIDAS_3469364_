const express = require('express');
const verifyToken = require('../middlewares/verificarToken');
const {
  listarMascotasPerdidas,
  crearReporteMascotaPerdida,
} = require('../controllers/reportes.controller');

const router = express.Router();

router.get('/mascotas-perdidas', listarMascotasPerdidas);
router.post('/mascotas-perdidas', verifyToken, (req, res, next) => {
  if (req.usuario?.rol !== 'persona') {
    return res.status(403).json({ mensaje: 'Solo una cuenta de persona puede publicar reportes.' });
  }
  return next();
}, crearReporteMascotaPerdida);

module.exports = router;
