import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import { createAdminSession, createPasswordHash, verifyAdminPassword, verifyAdminSession } from "./admin-auth";

const previous = {
  email: process.env.ADMIN_EMAIL,
  hash: process.env.ADMIN_PASSWORD_HASH,
  secret: process.env.AUTH_SECRET,
};

before(() => {
  process.env.ADMIN_EMAIL = "admin@example.test";
  process.env.AUTH_SECRET = "test-secret-with-at-least-32-characters-long";
  process.env.ADMIN_PASSWORD_HASH = createPasswordHash("correct horse battery staple", "fixed-test-salt");
});

after(() => {
  if (previous.email === undefined) delete process.env.ADMIN_EMAIL; else process.env.ADMIN_EMAIL = previous.email;
  if (previous.hash === undefined) delete process.env.ADMIN_PASSWORD_HASH; else process.env.ADMIN_PASSWORD_HASH = previous.hash;
  if (previous.secret === undefined) delete process.env.AUTH_SECRET; else process.env.AUTH_SECRET = previous.secret;
});

describe("admin authentication primitives", () => {
  it("accepts the configured password and rejects an incorrect password", () => {
    assert.equal(verifyAdminPassword("correct horse battery staple"), true);
    assert.equal(verifyAdminPassword("incorrect"), false);
  });

  it("accepts a valid signed session", () => {
    const token = createAdminSession("admin@example.test");
    assert.equal(verifyAdminSession(token), true);
  });

  it("rejects missing, malformed and tampered sessions", () => {
    assert.equal(verifyAdminSession(undefined), false);
    assert.equal(verifyAdminSession("not-a-session"), false);
    const token = createAdminSession("admin@example.test");
    const [payload, signature] = token.split(".");
    const tampered = `${payload}.${(signature[0] === "a" ? "b" : "a")}${signature.slice(1)}`;
    assert.equal(verifyAdminSession(tampered), false);
  });

  it("rejects sessions for another configured administrator", () => {
    const token = createAdminSession("other@example.test");
    assert.equal(verifyAdminSession(token), false);
  });
});
