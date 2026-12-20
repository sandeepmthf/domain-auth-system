import { test, mock, beforeEach } from "node:test";
import assert from "node:assert/strict";

const SRC = new URL("../src/", import.meta.url);
const USER_MODEL = new URL("models/User.js", SRC).href;

const ACTOR_ID = "507f1f77bcf86cd799439099";
const TARGET_ID = "507f1f77bcf86cd799439011";

const state = {
  findByIdCalls: [],
  findByIdAndUpdateCalls: [],
  findOneAndUpdateCalls: [],
  countDocumentsCalls: [],
  findByIdResult: null,
  findByIdError: null,
  countDocumentsResult: 0,
  findByIdAndUpdateResult: null,
  findOneAndUpdateResult: null,
  findOneAndUpdateError: null,
  findResult: [],
};

mock.module(USER_MODEL, {
  defaultExport: {
    find: () => ({
      select: () => ({
        sort: () => ({
          lean: async () => state.findResult,
        }),
      }),
    }),
    findById: (id) => {
      state.findByIdCalls.push(id);
      return {
        select: () => ({
          lean: async () => {
            if (state.findByIdError) throw state.findByIdError;
            return state.findByIdResult;
          },
        }),
      };
    },
    countDocuments: async (query) => {
      state.countDocumentsCalls.push(query);
      return state.countDocumentsResult;
    },
    findOneAndUpdate: async (filter, update, opts) => {
      state.findOneAndUpdateCalls.push({ filter, update, opts });
      if (state.findOneAndUpdateError) throw state.findOneAndUpdateError;
      return state.findOneAndUpdateResult;
    },
    findByIdAndUpdate: (id, update, opts) => {
      state.findByIdAndUpdateCalls.push({ id, update, opts });
      return {
        select: () => Promise.resolve(state.findByIdAndUpdateResult),
      };
    },
  },
});

const { loginUser } = await import(
  new URL("controllers/authController.js", SRC)
);
const { getAllUsers, updateUserRole, updateUserStatus } = await import(
  new URL("controllers/adminController.js", SRC)
);

function mockRes() {
  return {
    statusCode: null,
    body: null,
    status(c) {
      this.statusCode = c;
      return this;
    },
    json(p) {
      this.body = p;
      return this;
    },
  };
}

function adminReq(overrides = {}) {
  return {
    params: { userId: TARGET_ID },
    body: { role: "Admin" },
    dbUser: { _id: ACTOR_ID, role: "Admin" },
    ...overrides,
  };
}

beforeEach(() => {
  state.findByIdCalls = [];
  state.findByIdAndUpdateCalls = [];
  state.findOneAndUpdateCalls = [];
  state.countDocumentsCalls = [];
  state.findByIdResult = null;
  state.findByIdError = null;
  state.countDocumentsResult = 0;
  state.findByIdAndUpdateResult = null;
  state.findOneAndUpdateResult = null;
  state.findOneAndUpdateError = null;
  state.findResult = [];
});

// ---- authController.loginUser ----

test("L1: login ignores the request body (no privilege escalation path)", async () => {
  state.findOneAndUpdateResult = {
    firebaseUid: "uid-1",
    name: "John",
    email: "john@hbplus.fit",
    picture: "",
    role: "User",
    isActive: true,
  };
  const res = mockRes();
  const req = {
    user: {
      uid: "uid-1",
      email: "john@hbplus.fit",
      emailVerified: true,
      name: "John",
      picture: "",
    },
    body: { role: "Admin", isActive: true, firebaseUid: "attacker" },
  };
  await loginUser(req, res);

  const call = state.findOneAndUpdateCalls[0];
  assert.ok(call, "findOneAndUpdate should be called");
  assert.deepEqual(Object.keys(call.update.$setOnInsert).sort(), [
    "isActive",
    "role",
  ]);
  assert.equal(call.update.$setOnInsert.role, "User");
  assert.equal(call.update.$setOnInsert.isActive, true);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.user.role, "User");
});

test("L2: deactivated account login -> 403", async () => {
  state.findOneAndUpdateResult = {
    firebaseUid: "uid-1",
    name: "John",
    email: "john@hbplus.fit",
    picture: "",
    role: "User",
    isActive: false,
  };
  const res = mockRes();
  await loginUser(
    {
      user: {
        uid: "uid-1",
        email: "john@hbplus.fit",
        emailVerified: true,
      },
      body: {},
    },
    res
  );
  assert.equal(res.statusCode, 403);
  assert.match(res.body.message, /deactivated/i);
});

test("L3: login response exposes only intended fields", async () => {
  state.findOneAndUpdateResult = {
    _id: "mongo-id",
    firebaseUid: "uid-1",
    name: "John",
    email: "john@hbplus.fit",
    picture: "",
    role: "User",
    isActive: true,
    __v: 0,
  };
  const res = mockRes();
  await loginUser(
    {
      user: {
        uid: "uid-1",
        email: "john@hbplus.fit",
        emailVerified: true,
        name: "John",
      },
      body: {},
    },
    res
  );
  assert.deepEqual(Object.keys(res.body.user).sort(), [
    "email",
    "emailVerified",
    "name",
    "picture",
    "role",
    "uid",
  ]);
});

test("L4: duplicate key error (E11000) -> 409, not 500", async () => {
  const error = new Error("E11000 duplicate key error");
  error.code = 11000;
  state.findOneAndUpdateError = error;

  const res = mockRes();
  await loginUser(
    {
      user: {
        uid: "uid-1",
        email: "john@hbplus.fit",
        emailVerified: true,
      },
      body: {},
    },
    res
  );
  assert.equal(res.statusCode, 409);
});

// ---- adminController.updateUserRole ----

test("R1: invalid ObjectId -> 400, no write", async () => {
  const res = mockRes();
  await updateUserRole(adminReq({ params: { userId: "not-an-id" } }), res);
  assert.equal(res.statusCode, 400);
  assert.equal(state.findByIdAndUpdateCalls.length, 0);
});

test("R2: invalid role value -> 400, no write", async () => {
  const res = mockRes();
  await updateUserRole(adminReq({ body: { role: "SuperAdmin" } }), res);
  assert.equal(res.statusCode, 400);
  assert.equal(state.findByIdAndUpdateCalls.length, 0);
});

test("R3: missing role -> 400, no write", async () => {
  const res = mockRes();
  await updateUserRole(adminReq({ body: {} }), res);
  assert.equal(res.statusCode, 400);
});

test("R4: admin cannot change their own role -> 400", async () => {
  const res = mockRes();
  await updateUserRole(
    adminReq({ params: { userId: ACTOR_ID } }),
    res
  );
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /own role/i);
  assert.equal(state.findByIdAndUpdateCalls.length, 0);
});

test("R5: only the role field is written", async () => {
  state.findByIdAndUpdateResult = { _id: TARGET_ID, role: "User" };
  const res = mockRes();
  await updateUserRole(
    adminReq({ body: { role: "User", isActive: false, email: "evil@evil.com" } }),
    res
  );
  assert.equal(res.statusCode, 200);

  const call = state.findByIdAndUpdateCalls[0];
  assert.deepEqual(Object.keys(call.update), ["$set"]);
  assert.deepEqual(Object.keys(call.update.$set), ["role"]);
});

test("R6: target user not found -> 404", async () => {
  state.findByIdAndUpdateResult = null;
  const res = mockRes();
  await updateUserRole(adminReq(), res);
  assert.equal(res.statusCode, 404);
});

test("R7: demoting the last Admin is rejected", async () => {
  state.findByIdResult = { _id: TARGET_ID, role: "Admin", isActive: true };
  state.countDocumentsResult = 0; // no other active Admin remains

  const res = mockRes();
  await updateUserRole(adminReq({ body: { role: "User" } }), res);

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /last Admin/i);
  assert.equal(state.findByIdAndUpdateCalls.length, 0);
});

test("R8: demoting a non-last Admin is allowed", async () => {
  state.findByIdResult = { _id: TARGET_ID, role: "Admin", isActive: true };
  state.countDocumentsResult = 1; // one other active Admin remains
  state.findByIdAndUpdateResult = { _id: TARGET_ID, role: "User" };

  const res = mockRes();
  await updateUserRole(adminReq({ body: { role: "User" } }), res);

  assert.equal(res.statusCode, 200);
  assert.equal(state.findByIdAndUpdateCalls.length, 1);
});

test("R9: promoting a User skips the last-Admin guard", async () => {
  state.findByIdAndUpdateResult = { _id: TARGET_ID, role: "Admin" };

  const res = mockRes();
  await updateUserRole(adminReq({ body: { role: "Admin" } }), res);

  assert.equal(res.statusCode, 200);
  assert.equal(state.findByIdCalls.length, 0);
  assert.equal(state.countDocumentsCalls.length, 0);
});

test("R10: demoting a non-Admin skips the last-Admin guard", async () => {
  state.findByIdResult = { _id: TARGET_ID, role: "User", isActive: true };
  state.findByIdAndUpdateResult = { _id: TARGET_ID, role: "Admin" };

  const res = mockRes();
  await updateUserRole(adminReq({ body: { role: "Admin" } }), res);

  assert.equal(res.statusCode, 200);
  assert.equal(state.countDocumentsCalls.length, 0);
});

// ---- adminController.updateUserStatus ----

test("S1: non-boolean isActive -> 400, no write", async () => {
  const res = mockRes();
  await updateUserStatus(adminReq({ body: { isActive: "false" } }), res);
  assert.equal(res.statusCode, 400);
  assert.equal(state.findByIdAndUpdateCalls.length, 0);
});

test("S2: admin cannot deactivate themselves -> 400", async () => {
  const res = mockRes();
  await updateUserStatus(
    adminReq({
      params: { userId: ACTOR_ID },
      body: { isActive: false },
    }),
    res
  );
  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /own account status/i);
  assert.equal(state.findByIdAndUpdateCalls.length, 0);
});

test("S3: only the isActive field is written", async () => {
  state.findByIdAndUpdateResult = { _id: TARGET_ID, isActive: true };

  const res = mockRes();
  await updateUserStatus(adminReq({ body: { isActive: true, role: "Admin" } }), res);

  assert.equal(res.statusCode, 200);
  assert.deepEqual(Object.keys(state.findByIdAndUpdateCalls[0].update.$set), [
    "isActive",
  ]);
});

test("S4: target not found -> 404", async () => {
  state.findByIdAndUpdateResult = null;
  const res = mockRes();
  await updateUserStatus(adminReq({ body: { isActive: false } }), res);
  assert.equal(res.statusCode, 404);
});

test("S5: deactivating the last Admin is rejected", async () => {
  state.findByIdResult = { _id: TARGET_ID, role: "Admin", isActive: true };
  state.countDocumentsResult = 0;

  const res = mockRes();
  await updateUserStatus(adminReq({ body: { isActive: false } }), res);

  assert.equal(res.statusCode, 400);
  assert.match(res.body.message, /last Admin/i);
  assert.equal(state.findByIdAndUpdateCalls.length, 0);
});

test("S6: deactivating a non-last Admin is allowed", async () => {
  state.findByIdResult = { _id: TARGET_ID, role: "Admin", isActive: true };
  state.countDocumentsResult = 1;
  state.findByIdAndUpdateResult = { _id: TARGET_ID, isActive: false };

  const res = mockRes();
  await updateUserStatus(adminReq({ body: { isActive: false } }), res);

  assert.equal(res.statusCode, 200);
});

test("S7: activating a user skips the last-Admin guard", async () => {
  state.findByIdAndUpdateResult = { _id: TARGET_ID, isActive: true };

  const res = mockRes();
  await updateUserStatus(adminReq({ body: { isActive: true } }), res);

  assert.equal(res.statusCode, 200);
  assert.equal(state.findByIdCalls.length, 0);
});

// ---- adminController.getAllUsers ----

test("U1: listing users returns the projected fields", async () => {
  state.findResult = [{ _id: "1", name: "A", email: "a@hbplus.fit" }];

  const res = mockRes();
  await getAllUsers(adminReq(), res);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.count, 1);
});
