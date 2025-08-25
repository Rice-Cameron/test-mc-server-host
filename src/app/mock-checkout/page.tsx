"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export default function MockCheckout() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const planId = searchParams.get("planId");

  useEffect(() => {
    // Simulate checkout completion after 2 seconds
    const timer = setTimeout(() => {
      router.push("/dashboard?payment=success&mock=true");
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Processing Mock Payment
        </h2>
        <p className="text-gray-600 mb-4">
          Simulating subscription for Plan ID: {planId}
        </p>
        <p className="text-sm text-blue-600 font-medium">
          🧪 Development Mode - No real charges
        </p>
      </div>
    </div>
  );
}