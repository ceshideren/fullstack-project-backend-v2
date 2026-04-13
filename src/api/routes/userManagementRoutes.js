const express = require('express');
const UserManagementController = require('../controllers/UserManagementController');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

router.use(authMiddleware);

router.get('/info', UserManagementController.getUserInfo);
router.get('/list', UserManagementController.listUsers);
router.get('/:id', UserManagementController.getUser);
router.post('/', UserManagementController.createUser);
router.put('/:id', UserManagementController.updateUser);
router.delete('/:id', UserManagementController.deleteUser);
router.post('/changepassword', UserManagementController.changePassword);

module.exports = router;
