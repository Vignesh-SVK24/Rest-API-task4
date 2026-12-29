// In-memory storage for now.
// Every function is async so swapping to MySQL (mysql2/promise) later
// will only require changing this file, not the controllers.
let users = [];
let nextId = 1;

async function findAll() {
  return users.map((user) => ({ ...user }));
}

async function findById(id) {
  const user = users.find((item) => item.id === id);
  return user ? { ...user } : null;
}

async function findByEmail(email) {
  const normalized = email.toLowerCase();
  const user = users.find((item) => item.email === normalized);
  return user ? { ...user } : null;
}

async function create({ name, email, age }) {
  const now = new Date().toISOString();
  const newUser = {
    id: nextId++,
    name,
    email: email.toLowerCase(),
    age,
    createdAt: now,
    updatedAt: now,
  };

  users.push(newUser);
  return { ...newUser };
}

async function update(id, { name, email, age }) {
  const index = users.findIndex((item) => item.id === id);
  if (index === -1) {
    return null;
  }

  users[index] = {
    ...users[index],
    name,
    email: email.toLowerCase(),
    age,
    updatedAt: new Date().toISOString(),
  };

  return { ...users[index] };
}

async function remove(id) {
  const index = users.findIndex((item) => item.id === id);
  if (index === -1) {
    return null;
  }

  const [deletedUser] = users.splice(index, 1);
  return { ...deletedUser };
}

// Helper used by automated tests to start each test with a clean store
async function reset() {
  users = [];
  nextId = 1;
}

module.exports = {
  findAll,
  findById,
  findByEmail,
  create,
  update,
  remove,
  reset,
};
