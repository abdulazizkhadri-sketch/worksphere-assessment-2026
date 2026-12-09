const pool = require("../db");

describe("WorkSphere Database Integration Tests", () => {
  let client;

  beforeEach(async () => {
    client = await pool.connect();
    await client.query("BEGIN");
  });

  afterEach(async () => {
    if (client) {
      await client.query("ROLLBACK");
      client.release();
    }
  });

  afterAll(async () => {
    await pool.end();
  });

  test("Database connection should work", async () => {
    const result = await client.query("SELECT NOW()");

    expect(result.rows.length).toBe(1);
    expect(result.rows[0].now).toBeDefined();
  });

  test("Organizations should maintain tenant isolation", async () => {
    const org1 = await client.query(
      "INSERT INTO organizations (name) VALUES ($1) RETURNING id",
      ["Integration Test Organization A"]
    );

    const org2 = await client.query(
      "INSERT INTO organizations (name) VALUES ($1) RETURNING id",
      ["Integration Test Organization B"]
    );

    const org1Id = org1.rows[0].id;
    const org2Id = org2.rows[0].id;

    await client.query(
      "INSERT INTO projects (organization_id, name) VALUES ($1, $2)",
      [org1Id, "Organization A Project"]
    );

    await client.query(
      "INSERT INTO projects (organization_id, name) VALUES ($1, $2)",
      [org2Id, "Organization B Project"]
    );

    const result = await client.query(
      "SELECT * FROM projects WHERE organization_id = $1",
      [org1Id]
    );

    expect(result.rows.length).toBe(1);
    expect(result.rows[0].name).toBe("Organization A Project");
  });

  test("Invalid organization reference should fail", async () => {
    await expect(
      client.query(
        "INSERT INTO projects (organization_id, name) VALUES ($1, $2)",
        [-999999, "Invalid Project"]
      )
    ).rejects.toThrow();
  });
});
