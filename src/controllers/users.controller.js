import {
  users,
  findUserById,
  findUserByEmail,
  addUser,
  updateUser,
  removeUser,
} from "../data/users.js";

function sanitizeUser(user) {
  const { password, ...safeUser } = user;
  return safeUser;
}

export function list(req, res) {
  res.json({
    count: users.length,
    data: users.map(sanitizeUser),
  });
}

export function getOne(req, res) {
  const id = Number(req.params.id);
  const user = findUserById(id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(sanitizeUser(user));
}

export function create(req, res) {
  const { name, email, password, role } = req.body ?? {};

  if (!email) {
    return res.status(400).json({ message: "email is required" });
  }

  if (findUserByEmail(email)) {
    return res.status(409).json({ message: "email already exists" });
  }

  const user = addUser({ name, email, password, role });
  res.status(201).json(sanitizeUser(user));
}

export function update(req, res) {
  const id = Number(req.params.id);
  const { email } = req.body ?? {};

  if (email) {
    const existing = findUserByEmail(email);
    if (existing && existing.id !== id) {
      return res.status(409).json({ message: "email already exists" });
    }
  }

  const updated = updateUser(id, req.body ?? {});
  if (!updated) {
    return res.status(404).json({ message: "User not found" });
  }

  res.json(sanitizeUser(updated));
}

export function remove(req, res) {
  const id = Number(req.params.id);
  const ok = removeUser(id);

  if (!ok) {
    return res.status(404).json({ message: "User not found" });
  }

  res.status(204).send();
}