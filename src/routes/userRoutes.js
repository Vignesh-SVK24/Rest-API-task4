const express = require('express');
const userController = require('../controllers/userController');
const {
  validateUserId,
  validateUserBody,
  validatePartialUserBody,
} = require('../middleware/validateUser');

const router = express.Router();

// Mounted at /api/users in src/app.js
router.get('/', userController.getAllUsers);
router.get('/:id', validateUserId, userController.getUserById);
router.post('/', validateUserBody, userController.createUser);
router.put('/:id', validateUserId, validateUserBody, userController.updateUser);
router.patch('/:id', validateUserId, validatePartialUserBody, userController.patchUser);
router.delete('/:id', validateUserId, userController.deleteUser);

module.exports = router;
