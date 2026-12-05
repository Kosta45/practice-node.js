import { describe, test, expect } from "@jest/globals";
import request from "supertest";
import app from "../../app.js";

const testUser = {
  email: "news-test@example.com",
  password: "Password123!",
  confirmPassword: "Password123!",
};

const testPost = {
  title: "Test news",
  text: "This is a test news post for API testing.",
  genre: "Other",
  isPrivate: false,
};

const registerAndGetToken = async (): Promise<string> => {
  const response = await request(app).post("/auth/register").send(testUser);

  return response.body.token;
};

const createTestPost = async (token: string) => {
  return request(app)
    .post("/api/newsposts/")
    .set("Authorization", token)
    .send(testPost);
};

describe("GET /api/newsposts/", () => {
  test("should return all newsposts", async () => {
    const token = await registerAndGetToken();

    await createTestPost(token);
    await createTestPost(token);

    const response = await request(app)
      .get("/api/newsposts/")
      .query({ page: 0, size: 10 });

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
  });

  test("should reject invalid pagination parameters", async () => {
    const response = await request(app)
      .get("/api/newsposts/")
      .query({ page: -1, size: 10 });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("message");
  });
});

describe("GET /api/newsposts/:id", () => {
  test("should return a newspost by ID", async () => {
    const token = await registerAndGetToken();

    const createdPost = await createTestPost(token);
    const postId = createdPost.body.id;

    const response = await request(app).get(`/api/newsposts/${postId}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("id", postId);
    expect(response.body).toHaveProperty("title", testPost.title);
    expect(response.body.author).toHaveProperty("email", testUser.email);
  });

  test("should return 404 for a non-existing newspost", async () => {
    const response = await request(app).get("/api/newsposts/999999");

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("message");
  });

  test("should reject an invalid ID", async () => {
    const response = await request(app).get("/api/newsposts/abc");

    expect(response.status).toBe(400);
  });
});

describe("POST /api/newsposts/", () => {
  test("should create a newspost", async () => {
    const token = await registerAndGetToken();

    const response = await createTestPost(token);

    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("id");
    expect(response.body).toHaveProperty("title", testPost.title);
    expect(response.body).toHaveProperty("text", testPost.text);
    expect(response.body).toHaveProperty("genre", testPost.genre);
    expect(response.body).toHaveProperty("isPrivate", testPost.isPrivate);
    expect(response.body.author).toHaveProperty("email", testUser.email);
  });

  test("should reject a request without JWT", async () => {
    const response = await request(app).post("/api/newsposts/").send(testPost);

    expect(response.status).toBe(401);
  });
});

describe("PUT /api/newsposts/:id", () => {
  test("should update an existing newspost", async () => {
    const token = await registerAndGetToken();

    const createdPost = await createTestPost(token);
    const postId = createdPost.body.id;

    const response = await request(app)
      .put(`/api/newsposts/${postId}`)
      .send({ title: "Updated news" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("id", postId);
    expect(response.body).toHaveProperty("title", "Updated news");
    expect(response.body).toHaveProperty("text", testPost.text);
  });

  test("should return 404 when updating a non-existing newspost", async () => {
    const response = await request(app)
      .put("/api/newsposts/999999")
      .send({ title: "Updated news" });

    expect(response.status).toBe(404);
  });
});

describe("DELETE /api/newsposts/:id", () => {
  test("should delete an existing newspost", async () => {
    const token = await registerAndGetToken();

    const createdPost = await createTestPost(token);
    const postId = createdPost.body.id;

    const response = await request(app).delete(`/api/newsposts/${postId}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty("id", postId);

    const getResponse = await request(app).get(`/api/newsposts/${postId}`);

    expect(getResponse.status).toBe(404);
  });

  test("should return 404 when deleting a non-existing newspost", async () => {
    const response = await request(app).delete("/api/newsposts/999999");

    expect(response.status).toBe(404);
  });
});
