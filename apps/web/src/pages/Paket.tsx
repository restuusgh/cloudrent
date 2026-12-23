import type { CSSProperties } from "react";
import { Cpu, HardDrive, Memory } from "@phosphor-icons/react";
import {
  PricingSection,
  type PricingPlan,
} from "@/components/ui/pricing-section";
import { mockPlans } from "@/mocks/data";
import { monthlyPrice } from "@/lib/format";
import type { Plan } from "@/types";

// Placeholder: diskon jika memilih tagihan tahunan. Sesuaikan sendiri.
const ANNUAL_DISCOUNT = 0.2;

const accents = ["#3b5bff", "#b4b4bb", "#22c55e", "#f59e0b"];

// Samakan dengan warna background halaman (bg-slate-950 di Layout)
const pageBackground = { "--background": "#020617" } as CSSProperties;

function toPricingPlan(plan: Plan, index: number, total: number): PricingPlan {
  const monthly = monthlyPrice(plan.pricePerHour);
  const featured = total > 2 && index === Math.floor(total / 2);

  return {
    id: String(plan.id),
    name: plan.name,
    description: `${plan.vcpu} vCPU, ${plan.ramGb} GB RAM, ${plan.diskGb} GB SSD.`,
    price: {
      monthly,
      annually: Math.round(monthly * (1 - ANNUAL_DISCOUNT)),
    },
    accent: accents[index % accents.length],
    featured,
    badge: featured ? "Populer" : undefined,
    cta: {
      label: "Sewa Sekarang",
      href: `/order/${plan.id}`,
    },
    features: [
      { label: `${plan.vcpu} vCPU`, icon: <Cpu weight="fill" /> },
      { label: `${plan.ramGb} GB RAM`, icon: <Memory weight="fill" /> },
      { label: `${plan.diskGb} GB SSD`, icon: <HardDrive weight="fill" /> },
    ],
  };
}

const plans = mockPlans.map((plan, i, all) =>
  toPricingPlan(plan, i, all.length)
);

const Paket = () => {
  return (
    <div style={pageBackground} className="[&>section]:bg-transparent!">
      <PricingSection
        title="Pilih paket server yang pas"
        plans={plans}
      />
    </div>
  );
};

export default Paket;