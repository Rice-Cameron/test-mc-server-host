"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";

const plans = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for small groups",
    price: 5,
    memory: 2048,
    maxPlayers: 10,
    diskSpace: 5,
    features: [
      "2GB RAM",
      "10 Player Slots",
      "5GB SSD Storage",
      "DDoS Protection",
      "24/7 Support",
      "Automatic Backups",
    ],
  },
  {
    id: "professional",
    name: "Professional",
    description: "Great for communities",
    price: 12,
    memory: 4096,
    maxPlayers: 25,
    diskSpace: 15,
    featured: true,
    features: [
      "4GB RAM",
      "25 Player Slots",
      "15GB SSD Storage",
      "DDoS Protection",
      "24/7 Priority Support",
      "Automatic Backups",
      "Plugin Support",
      "Custom JAR Files",
    ],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For large servers",
    price: 25,
    memory: 8192,
    maxPlayers: 60,
    diskSpace: 35,
    features: [
      "8GB RAM",
      "60 Player Slots",
      "35GB SSD Storage",
      "DDoS Protection",
      "24/7 VIP Support",
      "Automatic Backups",
      "Plugin Support",
      "Custom JAR Files",
      "Dedicated IP",
      "MySQL Database",
    ],
  },
];

export default function PricingPage() {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");

  const handleSubscribe = async (planId: string) => {
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });

      const { sessionId } = await response.json();

      if (sessionId) {
        const stripe = await import("@stripe/stripe-js").then(m => m.loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!));
        if (stripe) {
          stripe.redirectToCheckout({ sessionId });
        }
      }
    } catch (error) {
      console.error("Failed to create checkout session:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      <nav className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-emerald-400">
            MCHostPro
          </Link>
          <div className="space-x-6">
            <Link href="/" className="hover:text-emerald-400 transition-colors">
              Home
            </Link>
            <Link href="/auth/signin" className="bg-emerald-500 hover:bg-emerald-600 px-4 py-2 rounded-lg transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </nav>

      <main className="container mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">Choose Your Plan</h1>
          <p className="text-xl text-slate-300 mb-8">
            Start your Minecraft server today with our flexible hosting plans
          </p>
          
          <div className="inline-flex bg-slate-800 rounded-lg p-1">
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`px-6 py-2 rounded-md transition-colors ${
                billingCycle === "monthly"
                  ? "bg-emerald-500 text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingCycle("yearly")}
              className={`px-6 py-2 rounded-md transition-colors ${
                billingCycle === "yearly"
                  ? "bg-emerald-500 text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              Yearly <span className="text-sm text-emerald-400">(Save 20%)</span>
            </button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`bg-slate-800 rounded-xl p-8 relative ${
                plan.featured ? "border-2 border-emerald-400 scale-105" : ""
              }`}
            >
              {plan.featured && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-emerald-400 text-slate-900 px-4 py-1 rounded-full text-sm font-semibold">
                  Most Popular
                </div>
              )}
              
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <p className="text-slate-300 mb-4">{plan.description}</p>
                <div className="text-4xl font-bold mb-2">
                  ${billingCycle === "yearly" ? Math.floor(plan.price * 0.8) : plan.price}
                  <span className="text-lg text-slate-400">/month</span>
                </div>
                {billingCycle === "yearly" && (
                  <p className="text-sm text-emerald-400">
                    Billed ${Math.floor(plan.price * 0.8 * 12)} yearly
                  </p>
                )}
              </div>

              <ul className="space-y-3 mb-8">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-emerald-400" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handleSubscribe(plan.id)}
                className={`w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-colors ${
                  plan.featured
                    ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                    : "bg-slate-700 hover:bg-slate-600 text-white"
                }`}
              >
                Get Started <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="text-center mt-16">
          <p className="text-slate-300 mb-4">
            Need something custom? <Link href="/contact" className="text-emerald-400 hover:underline">Contact us</Link>
          </p>
          <p className="text-sm text-slate-400">
            All plans include 7-day money-back guarantee
          </p>
        </div>
      </main>
    </div>
  );
}