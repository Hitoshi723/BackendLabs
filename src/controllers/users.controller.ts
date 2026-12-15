import type { Request, Response } from "express";
import {
  users,
  findUserById,
  findUserByEmail,
  addUser,
  updateUser,
  removeUser,
  type User,
} from "../data/users.js";

function sanitizeUser(user: User) {
  const { password, ...safeUser } = user;
  return safeUser;
}

export function list(req: Request, res: Response) {
  res.json({
    count: users.length,
    data: users.map(sanitizeUser),
  });
}

export function getOne(req: Request, res: Response) {
  const id = Number(req.params.id);
  const user = findUserById(id);

  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  res.json(sanitizeUser(user));
}

export function create(req: Request, res: Response) {
  const { name, email, password, role } = req.body ?? {};

  if (!email) {
    res.status(400).json({ message: "email is required" });
    return;
  }

  if (findUserByEmail(email)) {
    res.status(409).json({ message: "email already exists" });
    return;
  }

  const user = addUser({ name, email, password, role });
  res.status(201).json(sanitizeUser(user));
}

export function update(req: Request, res: Response) {
  const id = Number(req.params.id);
  const { email } = req.body ?? {};

  if (email) {
    const existing = findUserByEmail(email);
    if (existing && existing.id !== id) {
      res.status(409).json({ message: "email already exists" });
      return;
    }
  }

  const updated = updateUser(id, req.body ?? {});
  if (!updated) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  res.json(sanitizeUser(updated));
}

export function remove(req: Request, res: Response) {
  const id = Number(req.params.id);
  const ok = removeUser(id);

  if (!ok) {
    res.status(404).json({ message: "User not found" });
    return;
  }

  res.status(204).send();
}