const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Ensures :id is a positive whole number before hitting the controller
function validateUserId(req, res, next) {
  const { id } = req.params;

  if (!/^[1-9]\d*$/.test(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid user id. Must be a positive integer.',
    });
  }

  req.userId = Number(id);
  next();
}

// Validates and normalizes the request body for creating or updating a user
function validateUserBody(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: 'Request body must be a JSON object',
    });
  }

  const { name, email, age } = req.body;
  const errors = [];

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    errors.push('name is required and must be a string between 2 and 100 characters');
  }

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
    errors.push('email is required and must be a valid email address');
  }

  if (typeof age !== 'number' || !Number.isInteger(age) || age < 1 || age > 120) {
    errors.push('age is required and must be an integer between 1 and 120');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  // Save clean, normalized values back onto req.body for the controller
  req.body = {
    name: name.trim(),
    email: email.trim().toLowerCase(),
    age,
  };

  next();
}

// Validates a partial body for PATCH /api/users/:id (at least one allowed field required)
function validatePartialUserBody(req, res, next) {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({
      success: false,
      message: 'Request body must be a JSON object',
    });
  }

  const updates = {};
  const errors = [];
  const hasName = Object.prototype.hasOwnProperty.call(req.body, 'name');
  const hasEmail = Object.prototype.hasOwnProperty.call(req.body, 'email');
  const hasAge = Object.prototype.hasOwnProperty.call(req.body, 'age');

  if (!hasName && !hasEmail && !hasAge) {
    return res.status(400).json({
      success: false,
      message: 'Provide at least one field to update: name, email, or age',
    });
  }

  if (hasName) {
    const { name } = req.body;
    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
      errors.push('name must be a string between 2 and 100 characters');
    } else {
      updates.name = name.trim();
    }
  }

  if (hasEmail) {
    const { email } = req.body;
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      errors.push('email must be a valid email address');
    } else {
      updates.email = email.trim().toLowerCase();
    }
  }

  if (hasAge) {
    const { age } = req.body;
    if (typeof age !== 'number' || !Number.isInteger(age) || age < 1 || age > 120) {
      errors.push('age must be an integer between 1 and 120');
    } else {
      updates.age = age;
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  req.body = updates;
  next();
}

module.exports = {
  validateUserId,
  validateUserBody,
  validatePartialUserBody,
};
