import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { expect, test } from "vitest";

const users = createRequire(import.meta.url)("../../../backend/db/data/development-data/users.js");

test.each(users)("$username has a picture that is part of the site", ({ avatar_url }) => {
  expect(avatar_url).toMatch(/^\/avatars\/[\w-]+\.svg$/);
  expect(existsSync(`public${avatar_url}`)).toBe(true);
});
