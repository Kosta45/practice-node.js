import { User } from "../db/database/User.js";
import AppDataSource from "../db/data-source.js";

import registerValidation from "../validator/registerValidator.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

interface LoginData {
  email: string;
  password: string;
}

const JWT_SECRET = process.env.JWT_SECRET;

export class AuthService {
  private userRepository = AppDataSource.getRepository(User);

  private generateToken(userId: string, email: string): string {
    return jwt.sign({ userId, email }, JWT_SECRET!, {
      expiresIn: "1h",
    });
  }

  async register(email: string, password: string, confirmPassword: string) {
    if (password !== confirmPassword) {
      throw new Error("Passwords do not match.");
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (
      !registerValidation({ email: normalizedEmail, password, confirmPassword })
    ) {
      throw new Error("Password or email is invalid.");
    }

    const existingUser = await this.userRepository.findOneBy({
      email: normalizedEmail,
    });

    if (existingUser) {
      throw new Error("User already exists!");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = this.userRepository.create({
      email: normalizedEmail,
      password: hashedPassword,
    });

    await this.userRepository.save(user);

    const token = this.generateToken(String(user.id), user.email);

    return {
      user: { id: user.id, email: user.email },
      token: `Bearer ${token}`,
    };
  }

  async login(dataUser: LoginData) {
    const normalizedEmail = dataUser.email.trim().toLowerCase();

    const existingUser = await this.userRepository.findOneBy({
      email: normalizedEmail,
    });

    if (!existingUser) {
      throw new Error("Invalid email or password.");
    }

    const isPasswordValid = await bcrypt.compare(
      dataUser.password,
      existingUser.password,
    );

    if (!isPasswordValid) {
      throw new Error("Invalid email or password.");
    }

    const token = this.generateToken(
      String(existingUser.id),
      existingUser.email,
    );

    return { token: `Bearer ${token}` };
  }
}
