const userData = require('../data/userData');

// Express 5 automatically forwards errors from async handlers to errorHandler.

async function getAllUsers(req, res) {
  const users = await userData.findAll();

  res.status(200).json({
    success: true,
    count: users.length,
    data: users,
  });
}

async function getUserById(req, res) {
  const user = await userData.findById(req.userId);

  if (!user) {
    return res.status(404).json({
      success: false,
      message: `User with id ${req.userId} not found`,
    });
  }

  res.status(200).json({
    success: true,
    data: user,
  });
}

async function createUser(req, res) {
  const { name, email, age } = req.body;

  // Prevent duplicate emails (mirrors a UNIQUE constraint in MySQL later)
  const existingUser = await userData.findByEmail(email);
  if (existingUser) {
    return res.status(409).json({
      success: false,
      message: 'A user with this email already exists',
    });
  }

  const newUser = await userData.create({ name, email, age });

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: newUser,
  });
}

async function updateUser(req, res) {
  const { name, email, age } = req.body;

  const existingUser = await userData.findById(req.userId);
  if (!existingUser) {
    return res.status(404).json({
      success: false,
      message: `User with id ${req.userId} not found`,
    });
  }

  // Allow keeping the same email, but reject emails used by another user
  const emailOwner = await userData.findByEmail(email);
  if (emailOwner && emailOwner.id !== req.userId) {
    return res.status(409).json({
      success: false,
      message: 'A user with this email already exists',
    });
  }

  const updatedUser = await userData.update(req.userId, { name, email, age });

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: updatedUser,
  });
}

async function deleteUser(req, res) {
  const deletedUser = await userData.remove(req.userId);

  if (!deletedUser) {
    return res.status(404).json({
      success: false,
      message: `User with id ${req.userId} not found`,
    });
  }

  res.status(200).json({
    success: true,
    message: 'User deleted successfully',
    data: deletedUser,
  });
}

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
