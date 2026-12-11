export const users = [
  { id: 1, name: "Bold", email: "bold@example.com", role: "admin", password: "secret123" },
  { id: 2, name: "Saraa", email: "saraa@example.com", role: "user", password: "secret456" },
  { id: 3, name: "Tuguldur", email: "tuguldur@example.com", role: "user", password: "secret789" },
  { id: 4, name: "Nomin", email: "nomin@example.com", role: "admin", password: "secret000" },
];

function stripPassword(user) {
  if (!user) return null;
  const { password, ...safeUser } = user;
  return safeUser;
}

export function getAllUsers() {
  return users.map((user) => stripPassword(user));
}

export function findUserById(id) {
  const user = users.find((u) => u.id === id);
  return stripPassword(user);
}

export function findByEmail(email) {
  const user = users.find(
    (u) => u.email.toLowerCase() === String(email).toLowerCase()
  );
  return stripPassword(user);
}

export function countAdmins() {
  return users.filter((u) => u.role === "admin").length;
}