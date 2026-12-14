import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Join the Haul Network | Soiltrackers",
  description:
    "Dump truck fleets and owner-operators in Metro Vancouver and the Fraser Valley: register your trucks for hauling work this spring. You set your rate. No fee to join.",
};

export default function HaulNetworkLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
