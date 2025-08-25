// Mock Stripe for local development
export const mockStripe = {
  customers: {
    async create(params: any) {
      return {
        id: `cus_mock_${Date.now()}`,
        email: params.email,
        name: params.name,
      };
    },
  },
  
  checkout: {
    sessions: {
      async create(params: any) {
        return {
          id: `cs_mock_${Date.now()}`,
          url: `http://localhost:3001/mock-checkout?planId=${params.metadata?.planId}`,
        };
      },
    },
  },

  webhooks: {
    constructEvent(body: string, signature: string, secret: string) {
      // Mock webhook event for development
      return {
        type: 'customer.subscription.created',
        data: {
          object: {
            id: `sub_mock_${Date.now()}`,
            customer: `cus_mock_${Date.now()}`,
            status: 'active',
            current_period_end: Math.floor(Date.now() / 1000) + (30 * 24 * 60 * 60),
          },
        },
      };
    },
  },
};

export const mockLoadStripe = () => {
  return Promise.resolve({
    redirectToCheckout: async ({ sessionId }: { sessionId: string }) => {
      // Redirect to mock checkout success
      window.location.href = '/dashboard?session_id=' + sessionId;
      return { error: null };
    },
  });
};