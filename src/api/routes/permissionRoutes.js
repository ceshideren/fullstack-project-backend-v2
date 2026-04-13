const express = require('express');
const PermissionController = require('../controllers/PermissionController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/list', PermissionController.listPermissions);
router.get('/:id', PermissionController.getPermission);
router.post('/', PermissionController.createPermission);
router.put('/:id', PermissionController.updatePermission);
router.delete('/:id', PermissionController.deletePermission);

module.exports = router;
