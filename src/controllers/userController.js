const userData = require('../data/userData');

// Express 5 automatically forwards errors from async handlers to errorHandler.

async function getAllUsers(req, res) {
  let users = await userData.findAll();

  const { search, page, limit } = req.query;

  // Optional case-insensitive search by name or email
  if (typeof search === 'string' && search.trim() !== '') {
    const term = search.trim().toLowerCase();
    users = users.filter(
      (user) =>
        user.name.toLowerCase().includes(term) ||
        user.email.toLowerCase().includes(term)
    );
  }

  // Optional pagination when page or limit is provided
  if (page !== undefined || limit !== undefined) {
    const pageNum = page === undefined ? 1 : Number(page);
    const limitNum = limit === undefined ? 10 : Number(limit);

    if (!Number.isInteger(pageNum) || pageNum < 1) {
      return res.status(400).json({
        success: false,
        message: 'Invalid page query parameter. Must be a positive integer.',
      });
    }

    if (!Number.isInteger(limitNum) || limitNum < 1 || limitNum > 100) {
      return res.status(400).json({
        success: false,
        message: 'Invalid limit query parameter. Must be an integer between 1 and 100.',
      });
    }

    const total = users.length;
    const totalPages = Math.ceil(total / limitNum);
    const start = (pageNum - 1) * limitNum;
    const pagedUsers = users.slice(start, start + limitNum);

    return res.status(200).json({
      success: true,
      count: pagedUsers.length,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
      data: pagedUsers,
    });
  }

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

async function patchUser(req, res) {
  const existingUser = await userData.findById(req.userId);
  if (!existingUser) {
    return res.status(404).json({
      success: false,
      message: `User with id ${req.userId} not found`,
    });
  }

  // Check duplicate email only if email is being updated
  if (req.body.email !== undefined) {
    const emailOwner = await userData.findByEmail(req.body.email);
    if (emailOwner && emailOwner.id !== req.userId) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists',
      });
    }
  }

  const updatedUser = await userData.update(req.userId, {
    name: req.body.name ?? existingUser.name,
    email: req.body.email ?? existingUser.email,
    age: req.body.age ?? existingUser.age,
  });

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
  patchUser,
  deleteUser,
};
