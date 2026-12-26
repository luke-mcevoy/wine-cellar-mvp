import type { ValueDashboardService } from "./api";

export const valueDashboardStub: ValueDashboardService = {
  async buildDashboard() {
    return {
      current: {
        recordedAt: new Date().toISOString(),
        totalEstimatedWorth: { amount: 0, currency: "USD" },
        byCountry: [],
        pricedBottleCount: 0,
        unpricedBottleCount: 0,
      },
      fluctuation: [],
    };
  },
};
