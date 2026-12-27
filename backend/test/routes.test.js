const assert = require("node:assert/strict");
const { after, describe, it } = require("node:test");
const mongoose = require("mongoose");

process.env.VERCEL = "1";
process.env.GEMINI_API_KEY = "test";
mongoose.connect = async () => mongoose;

const app = require("../index");

after(async () => {
  await mongoose.disconnect();
});

const routeMounts = new Map(
  app.router.stack
    .filter((layer) => layer.name === "router")
    .map((layer) => [
      layer.rawPath,
      layer.handle.stack
        .filter((child) => child.route)
        .map((child) => ({
          path: child.route.path,
          methods: Object.keys(child.route.methods),
        })),
    ])
);

describe("API route registration", () => {
  const mounts = [
    "/api/leads",
    "/api/deals",
    "/api/customers",
    "/api/dashboard",
    "/api/activities",
    "/api/meetings",
    "/api/messages",
    "/api/tasks",
    "/api/payments",
    "/api/products",
    "/api/quotations",
    "/api/invoices",
    "/api/contacts",
    "/api/campaigns",
    "/api/emails",
    "/api/notifications",
    "/api/profile",
    "/api/roles",
    "/api/segments",
    "/api/settings",
    "/api/team-members",
    "/api/tickets",
  ];

  for (const mount of mounts) {
    it(`mounts ${mount}`, () => {
      assert.ok(routeMounts.has(mount), `Expected ${mount} to be mounted`);
    });
  }

  it("provides complete contact and invoice endpoints", () => {
    for (const [mount, expected] of [
      ["/api/contacts", [["/", "get"], ["/", "post"], ["/:id", "patch"], ["/:id", "delete"]]],
      ["/api/invoices", [["/", "get"], ["/", "post"], ["/:id", "patch"], ["/:id", "delete"]]],
    ]) {
      const registered = routeMounts.get(mount);
      for (const [path, method] of expected) {
        assert.ok(
          registered.some((route) => route.path === path && route.methods.includes(method)),
          `Expected ${method.toUpperCase()} ${mount}${path}`
        );
      }
    }
  });
});
