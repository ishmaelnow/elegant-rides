// src/domain/auth.ts
import { User } from "./types";

export interface AuthAPI {
  /**
   * Returns the currently authenticated user,
   * or null if not authenticated.
   */
  me(): Promise<User | null>;

  /**
   * Performs login and returns the authenticated user.
   */
  login(email: string, password: string): Promise<User>;

  /**
   * Logs the user out.
   */
  logout(): Promise<void>;
}