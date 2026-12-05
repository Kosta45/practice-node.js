import { describe, test, expect } from "@jest/globals";
import request from "supertest";
import app from "../../app.js";

const testUser = {
  email: "test@example.com",
  password: "Password123!",
  confirmPassword: "Password123!",
};

describe("POST /auth/register", () => {
  test("should register a new user", async () => {
    const response = await request(app).post("/auth/register").send(testUser);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("user.id");
    expect(response.body.user).toHaveProperty("email", testUser.email);
    expect(response.body.user).not.toHaveProperty("password");
    expect(response.body).toHaveProperty("token");
  });

  test("should reject registration with an existing email", async () => {
    await request(app).post("/auth/register").send(testUser);

    const response = await request(app).post("/auth/register").send(testUser);

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("error");
  });
});

describe("POST /auth/login", () => {
  test("should login an existing user", async () => {
    await request(app).post("/auth/register").send(testUser);

    const response = await request(app).post("/auth/login").send({
      email: testUser.email,
      password: testUser.password,
    });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("token");
  });

  test("should reject login with incorrect password", async () => {
    await request(app).post("/auth/register").send(testUser);

    const response = await request(app).post("/auth/login").send({
      email: testUser.email,
      password: "WrongPassword123!",
    });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("error");
  });

  test("should reject login for a non-existing user", async () => {
    const response = await request(app).post("/auth/login").send({
      email: "unknown@example.com",
      password: "Password123!",
    });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("error");
  });
});
