const express = require('express');
const MenuController = require('../controllers/MenuController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/list', MenuController.getMenuTree);
router.get('/:id', MenuController.getMenu);
router.post('/', MenuController.createMenu);
router.put('/:id', MenuController.updateMenu);
router.delete('/:id', MenuController.deleteMenu);

module.exports = router;
