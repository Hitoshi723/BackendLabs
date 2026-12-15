export type User = {
  id: number;
  name?: string;
  email: string;
  password?: string;
  role?: string;
};

export const users: User[] = [
  { id: 1, name: "Bat", email: "bat@example.com", password: "Secret123!", role: "USER" },
  { id: 2, name: "Saraa", email: "saraa@example.com", password: "Password456!", role: "ADMIN" },
];

let nextUserId = 3;

export function findUserById(id: number) {
  return users.find((user) => user.id === id);
}

export function findUserByEmail(email: string) {
  return users.find(
    (user) => user.email.toLowerCase() === email.toLowerCase()
  );
}

export function addUser(input: Omit<User, "id">) {
  const user: User = {
    id: nextUserId++,
    role: "USER",
    ...input,
  };
  users.push(user);
  return user;
}

export function updateUser(id: number, changes: Partial<User>) {
  const user = findUserById(id);
  if (!user) return null;

  const { id: _ignoredId, ...safeChanges } = changes;
  Object.assign(user, safeChanges);
  return user;
}

export function removeUser(id: number) {
  const index = users.findIndex((user) => user.id === id);
  if (index === -1) return false;
  users.splice(index, 1);
  return true;
}