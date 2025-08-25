import Stripe from "stripe";
import { mockStripe, mockLoadStripe } from "./mock-stripe";

const isDevelopment = process.env.NODE_ENV === "development";
const useMockPayments = process.env.MOCK_PAYMENTS === "true";

export const stripe = (isDevelopment && useMockPayments) 
  ? mockStripe as any
  : new Stripe(process.env.STRIPE_SECRET_KEY!, {
      apiVersion: "2024-06-20",
      typescript: true,
    });

export const getStripe = () => {
  if (typeof window !== "undefined") {
    if (isDevelopment && useMockPayments) {
      return Promise.resolve(mockLoadStripe());
    }
    const { loadStripe } = require("@stripe/stripe-js");
    return loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);
  }
  return null;
};