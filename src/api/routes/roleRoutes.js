const express = require('express');
const RoleController = require('../controllers/RoleController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/list', RoleController.listRoles);
router.get('/:id', RoleController.getRole);
router.post('/', RoleController.createRole);
router.put('/:id', RoleController.updateRole);
router.delete('/:id', RoleController.deleteRole);

module.exports = router;
