const express    = require('express');
const router     = express.Router();
const controller = require('../controllers/categoria.controller');
const autenticar = require('../middlewares/Auth.middleware');

// Todas as rotas exigem token válido — categorias são por usuário
router.use(autenticar);

router.post('/',      controller.criar);
router.get('/',       controller.listar);
router.put('/:id',    controller.atualizar);
router.delete('/:id', controller.remover);

module.exports = router;
