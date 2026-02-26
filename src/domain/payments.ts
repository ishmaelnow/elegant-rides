// src/domain/payments.ts
import { ID } from "./types";

export interface Payment {
  id: ID;
  rideId: ID;
  payerEmail: string;
  amount: number;
  method: "card" | "wallet";
  status: "pending" | "completed" | "failed";
}

export interface PaymentsAPI {
  /**
   * Creates a payment record
   */
  createPayment(payment: Omit<Payment, "id">): Promise<void>;
}