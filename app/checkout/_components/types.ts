export const STEPS = ["Customer", "Delivery method", "Shipping address", "Payment", "Confirmation"] as const;
export type Addr = {
  id?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  landmark: string;
  city: string;
  lga: string;
  state: string;
};
export const emptyAddr: Addr = { fullName: "", phone: "", line1: "", line2: "", landmark: "", city: "", lga: "", state: "Lagos" };
export type Customer = { email: string; fullName: string; phone: string };
export type AppliedCoupon = { code: string; discount: number } | null;
