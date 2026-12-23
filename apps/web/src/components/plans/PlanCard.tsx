import type { Plan } from "../../types";
import { formatRupiah, monthlyPrice } from "../../lib/format";
import Button from "../ui/Button";

interface PlanCardProps {
  plan: Plan;
  onRent: (plan: Plan) => void;
}

export default function PlanCard({ plan, onRent }: PlanCardProps) {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <h3 className="text-lg font-semibold text-white">{plan.name}</h3>

      <p className="mt-4 text-3xl font-bold text-white">
        {formatRupiah(monthlyPrice(plan.pricePerHour))}
        <span className="text-sm font-normal text-slate-400"> /bulan</span>
      </p>
      <p className="text-xs text-slate-500">
        {formatRupiah(plan.pricePerHour)} per jam
      </p>

      <ul className="mt-6 flex-1 space-y-2 text-sm text-slate-300">
        <li>{plan.vcpu} vCPU</li>
        <li>{plan.ramGb} GB RAM</li>
        <li>{plan.diskGb} GB SSD</li>
      </ul>

      <Button className="mt-6 w-full" onClick={() => onRent(plan)}>
        Sewa Sekarang
      </Button>
    </div>
  );
}