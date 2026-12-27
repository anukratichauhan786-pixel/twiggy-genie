
type User = {
  id: string;
  name: string;
  email: string;
  password: string;
};

const globalForUsers = globalThis as typeof globalThis & {
  twiggyUsers?: Map<string, User>;
};

export const users =
  globalForUsers.twiggyUsers ??
  (globalForUsers.twiggyUsers = new Map<string, User>());
