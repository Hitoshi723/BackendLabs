export const users = [
  { id: 1, name: "Bat", email: "bat@example.com", password: "Secret123!", role: "USER" },
  { id: 2, name: "Saraa", email: "saraa@example.com", password: "Password456!", role: "ADMIN" },
];

let nextUserId = 3;

export function findUserById(id) {
  return users.find((user) => user.id === id);
}

export function findUserByEmail(email) {
  return users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase()
  );
}

export function addUser(input) {
  const user = {
    id: nextUserId++,
    role: "USER",
    ...input,
  };
  users.push(user);
  return user;
}

export function updateUser(id, changes) {
  const user = findUserById(id);
  if (!user) return null;

  const { id: _ignoredId, ...safeChanges } = changes;
  Object.assign(user, safeChanges);
  return user;
}

export function removeUser(id) {
  const index = users.findIndex((user) => user.id === id);
  if (index === -1) return false;
  users.splice(index, 1);
  return true;
}