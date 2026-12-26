import type { Money } from "../../types";

export type CountryValue = {
  country: string;
  total: Money;
  bottleCount: number;
};

export type ValueSnapshot = {
  recordedAt: string;
  totalEstimatedWorth: Money;
  byCountry: CountryValue[];
  pricedBottleCount: number;
  unpricedBottleCount: number;
};

export type CountryValuePoint = {
  bucket: string;
  country: string;
  total: Money;
};

export type ValueDashboardModel = {
  current: ValueSnapshot;
  fluctuation: CountryValuePoint[];
};
