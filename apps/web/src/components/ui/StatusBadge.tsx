import type { ServerStatus } from "../../types";

const config: Record<ServerStatus, { label: string; className: string }> = {
  provisioning: {
    label: "Provisioning",
    className: "bg-amber-500/15 text-amber-400",
  },
  running: {
    label: "Running",
    className: "bg-emerald-500/15 text-emerald-400",
  },
  stopped: {
    label: "Stopped",
    className: "bg-slate-500/15 text-slate-400",
  },
  terminated: {
    label: "Terminated",
    className: "bg-red-500/15 text-red-400",
  },
};

export default function StatusBadge({ status }: { status: ServerStatus }) {
  const { label, className } = config[status];

  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${className}`}>
      {label}
    </span>
  );
}