jest.mock("../queues/notificationQueue", () => ({
  add: jest.fn(),
}));

const request = require("supertest");
const app = require("../server");

describe("WorkSphere Backend API", () => {
  test("GET / should return successful API message", async () => {
    const response = await request(app).get("/");

    expect(response.statusCode).toBe(200);

    expect(response.body).toEqual({
      message: "WorkSphere Backend API is running successfully!",
    });
  });

  test("GET /unknown should return 404", async () => {
    const response = await request(app).get("/unknown");

    expect(response.statusCode).toBe(404);
  });
});