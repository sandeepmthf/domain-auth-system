import { test, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";

// Resolve the modules under test relative to this file so the suite is
// location independent. The mocks must resolve to the exact same module
// URLs that src/middleware/authMiddleware.js imports.
const SRC = new URL("../src/", import.meta.url);
const SVC = new URL("services/authService.js", SRC).href;
const USER_MODEL = new URL("models/User.js", SRC).href;
const MIDDLEWARE = new URL("middleware/authMiddleware.js", SRC).href;

// Mutable fakes returned by the mocked dependencies
const state = {
  tokenResult: null,
  tokenError: null,
  dbUser: null,
  dbError: null,
  findOneCalls: [],
};

mock.module(SVC, {
  namedExports: {
    verifyIdToken: async () => {
      if (state.tokenError) throw state.tokenError;
      return state.tokenResult;
    },
  },
});

mock.module(USER_MODEL, {
  defaultExport: {
    findOne: async (query) => {
      state.findOneCalls.push(query);
      if (state.dbError) throw state.dbError;
      return state.dbUser;
    },
  },
});

const { authenticateUser, requireDbUser, authorizeRoles } = await import(
  MIDDLEWARE
);

process.env.ALLOWED_DOMAIN = "hbplus.fit";

function mockRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

function mockReq({ token, user, dbUser } = {}) {
  const headers = {};
  if (token !== undefined) headers.authorization = `Bearer ${token}`;
  return { headers, user, dbUser, params: {}, body: {} };
}

const validUser = {
  uid: "uid-1",
  email: "john@hbplus.fit",
  emailVerified: true,
  name: "John",
  picture: "",
};

beforeEach(() => {
  state.tokenResult = { ...validUser };
  state.tokenError = null;
  state.dbUser = null;
  state.dbError = null;
  state.findOneCalls = [];
});

// ---- authenticateUser ----

test("A1: missing Authorization header -> 401", async () => {
  const res = mockRes();
  await authenticateUser(mockReq({}), res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.success, false);
});

test("A2: malformed header (no Bearer) -> 401", async () => {
  const res = mockRes();
  const req = mockReq({});
  req.headers.authorization = "Basic abc";
  await authenticateUser(req, res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 401);
});

test("A3: token verification failure (expired/invalid) -> 401", async () => {
  state.tokenError = new Error("Firebase ID token has expired");
  const res = mockRes();
  await authenticateUser(mockReq({ token: "x" }), res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 401);
  assert.match(res.body.message, /Invalid or expired/);
});

test("A4: unverified email -> 403", async () => {
  state.tokenResult = { ...validUser, emailVerified: false };
  const res = mockRes();
  await authenticateUser(mockReq({ token: "x" }), res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 403);
  assert.match(res.body.message, /verified email/i);
});

test("A5: missing email on decoded user -> 403", async () => {
  state.tokenResult = { uid: "u", emailVerified: true };
  const res = mockRes();
  await authenticateUser(mockReq({ token: "x" }), res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 403);
  assert.match(res.body.message, /verified email/i);
});

test("A6: unauthorized domain -> 403 with the exact required message", async () => {
  state.tokenResult = { ...validUser, email: "person@gmail.com" };
  const res = mockRes();
  await authenticateUser(mockReq({ token: "x" }), res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 403);
  assert.equal(
    res.body.message,
    "Access restricted. Please login using your official domain email."
  );
});

test("A7: lookalike domain rejected (hbplus.fit.evil.com)", async () => {
  state.tokenResult = { ...validUser, email: "a@hbplus.fit.evil.com" };
  const res = mockRes();
  await authenticateUser(mockReq({ token: "x" }), res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 403);
});

test("A8: lookalike domain rejected (hbplus.fitx)", async () => {
  state.tokenResult = { ...validUser, email: "a@hbplus.fitx" };
  const res = mockRes();
  await authenticateUser(mockReq({ token: "x" }), res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 403);
});

test("A9: subdomain rejected (sub.hbplus.fit)", async () => {
  state.tokenResult = { ...validUser, email: "a@sub.hbplus.fit" };
  const res = mockRes();
  await authenticateUser(mockReq({ token: "x" }), res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 403);
});

test("A10: uppercase domain accepted (case-insensitive)", async () => {
  state.tokenResult = { ...validUser, email: "John@HBPLUS.FIT" };
  const res = mockRes();
  let called = false;
  await authenticateUser(mockReq({ token: "x" }), res, () => {
    called = true;
  });
  assert.equal(called, true);
  assert.equal(res.statusCode, null);
});

test("A11: valid domain accepted and req.user attached", async () => {
  const res = mockRes();
  const req = mockReq({ token: "x" });
  let attached = null;
  await authenticateUser(req, res, () => {
    attached = req.user;
  });
  assert.ok(attached);
  assert.equal(attached.uid, "uid-1");
});

// ---- requireDbUser ----

test("B1: no DB record -> 403", async () => {
  state.dbUser = null;
  const res = mockRes();
  const req = mockReq({ user: validUser });
  await requireDbUser(req, res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 403);
  assert.equal(state.findOneCalls[0].firebaseUid, "uid-1");
});

test("B2: deactivated user -> 403", async () => {
  state.dbUser = {
    _id: "id1",
    firebaseUid: "uid-1",
    isActive: false,
    role: "User",
  };
  const res = mockRes();
  const req = mockReq({ user: validUser });
  await requireDbUser(req, res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 403);
  assert.match(res.body.message, /deactivated/i);
});

test("B3: active user attaches dbUser", async () => {
  state.dbUser = {
    _id: "id1",
    firebaseUid: "uid-1",
    isActive: true,
    role: "User",
  };
  const res = mockRes();
  const req = mockReq({ user: validUser });
  let ok = false;
  await requireDbUser(req, res, () => {
    ok = true;
  });
  assert.equal(ok, true);
  assert.equal(req.dbUser.role, "User");
});

test("B4: DB error -> 500 with a generic message", async () => {
  state.dbError = new Error("Mongo down");
  const res = mockRes();
  const req = mockReq({ user: validUser });
  await requireDbUser(req, res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 500);
  assert.equal(res.body.message, "Unable to verify your account.");
});

// ---- authorizeRoles ----

test("C1: no dbUser -> 401", async () => {
  const res = mockRes();
  authorizeRoles("Admin")(mockReq({}), res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 401);
});

test("C2: User role blocked from an Admin route -> 403", async () => {
  const res = mockRes();
  const req = mockReq({ dbUser: { role: "User" } });
  authorizeRoles("Admin")(req, res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 403);
});

test("C3: Admin role allowed on an Admin route", async () => {
  const res = mockRes();
  const req = mockReq({ dbUser: { role: "Admin" } });
  let ok = false;
  authorizeRoles("Admin")(req, res, () => {
    ok = true;
  });
  assert.equal(ok, true);
});

test("C4: unknown role blocked", async () => {
  const res = mockRes();
  const req = mockReq({ dbUser: { role: "SuperAdmin" } });
  authorizeRoles("Admin", "User")(req, res, () => {
    throw new Error("next() should not be called");
  });
  assert.equal(res.statusCode, 403);
});
