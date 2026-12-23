import type { Server } from "../../types";
import StatusBadge from "../ui/StatusBadge";

export default function ServerTable({ servers }: { servers: Server[] }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-800">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-900 text-slate-400">
          <tr>
            <th className="px-4 py-3 font-medium">Hostname</th>
            <th className="px-4 py-3 font-medium">Paket</th>
            <th className="px-4 py-3 font-medium">Spesifikasi</th>
            <th className="px-4 py-3 font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800">
          {servers.map((server) => (
            <tr key={server.id} className="hover:bg-slate-900/60">
              <td className="px-4 py-3 font-medium text-white">
                {server.hostname}
              </td>
              <td className="px-4 py-3">{server.plan.name}</td>
              <td className="px-4 py-3 text-slate-400">
                {server.plan.vcpu} vCPU · {server.plan.ramGb} GB · {server.plan.diskGb} GB
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={server.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}