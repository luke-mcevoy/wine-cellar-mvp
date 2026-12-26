import type { BottleStatusService } from "./api";

export const bottleStatusStub: BottleStatusService = {
  async consume(request, bottle) {
    const quantityToRemove = request.quantity ?? 1;
    const nextQuantity = Math.max(0, bottle.quantity - quantityToRemove);
    const nextStatus = nextQuantity === 0 ? "consumed" : "in_cellar";
    return {
      bottle: {
        ...bottle,
        quantity: nextQuantity,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      },
      previousStatus: bottle.status,
      removedFromActiveInventory: nextStatus === "consumed",
    };
  },
  async restoreToCellar(bottle) {
    return {
      ...bottle,
      status: "in_cellar",
      quantity: Math.max(1, bottle.quantity),
      updatedAt: new Date().toISOString(),
    };
  },
};
