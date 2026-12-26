import type { Bottle, BottleStatus } from "../../types";

export type ConsumeRequest = {
  bottleId: string;
  quantity?: number;
};

export type ConsumeResult = {
  bottle: Bottle;
  previousStatus: BottleStatus;
  removedFromActiveInventory: boolean;
};
