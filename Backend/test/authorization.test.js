jest.mock("../queues/notificationQueue", () => ({
  add: jest.fn(),
}));

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../server");

function generateToken(role) {
  return jwt.sign(
    {
      userId: 1,
      organizationId: 1,
      role: role,
    },
    process.env.JWT_SECRET
  );
}

describe("WorkSphere Authorization Tests", () => {
  test("Should reject requests without a token", async () => {
    const response = await request(app).get("/api/projects");

    expect(response.statusCode).toBe(401);
  });

  test("Should reject invalid tokens", async () => {
    const response = await request(app)
      .get("/api/projects")
      .set("Authorization", "Bearer invalid-token");

    expect(response.statusCode).toBe(403);
  });

  test("Members should not be allowed to create projects", async () => {
    const token = generateToken("member");

    const response = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Test Project",
        description: "Testing permissions",
        team: "Engineering",
      });

    expect(response.statusCode).toBe(403);
  });

  test("Owners should pass authorization but receive validation error for missing fields", async () => {
    const token = generateToken("owner");

    const response = await request(app)
      .post("/api/projects")
      .set("Authorization", `Bearer ${token}`)
      .send({});

    expect(response.statusCode).toBe(400);
  });
});