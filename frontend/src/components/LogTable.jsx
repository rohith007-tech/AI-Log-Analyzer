import { HiOutlineTableCells } from "react-icons/hi2";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function LogTable({ logs, loading }) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900/50 py-12 text-sm text-zinc-500">
        <AiOutlineLoading3Quarters className="h-5 w-5 animate-spin text-blue-400" />
        <p className="mt-3">Loading logs…</p>
      </div>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50" id="log-table-empty">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3">
          <h3 className="flex items-center gap-1.5 text-sm font-medium text-zinc-300">
            <HiOutlineTableCells className="h-4 w-4 text-zinc-600" />
            Parsed Log Entries
          </h3>
          <span className="rounded-full border border-zinc-800 px-2.5 py-0.5 text-xs text-zinc-600">
            0 entries
          </span>
        </div>
        <div className="p-8 text-center text-sm text-zinc-600">
          No logs loaded yet.
        </div>
      </div>
    );
  }

  function get_badge_style(level) {
    const l = (level || "").toLowerCase();
    if (l === "error" || l === "critical")
      return "bg-red-500/10 text-red-400 border-red-500/20";
    if (l === "warning" || l === "warn")
      return "bg-amber-500/10 text-amber-400 border-amber-500/20";
    if (l === "debug")
      return "bg-zinc-800 text-zinc-500 border-zinc-700";
    return "bg-blue-500/10 text-blue-400 border-blue-500/20";
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50" id="log-table">
      <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3">
        <h3 className="flex items-center gap-1.5 text-sm font-medium text-zinc-300">
          <HiOutlineTableCells className="h-4 w-4 text-zinc-600" />
          Parsed Log Entries
        </h3>
        <span className="rounded-full border border-zinc-800 px-2.5 py-0.5 text-xs text-zinc-500">
          {logs.length} entries
        </span>
      </div>

      <div className="max-h-150 overflow-auto custom-scroll">
        <table className="w-full table-fixed text-sm">
          <thead className="sticky top-0 z-10 bg-zinc-900">
            <tr className="border-b border-zinc-800">
              <th className="w-[8%] px-3 py-2.5 text-left text-xs font-medium uppercase tracking-wider text-zinc-600">
                Level
              </th>
              <th className="w-[60%] px-3 py-2.5 text-left text-xs font-medium uppercase tracking-wider text-zinc-600">
                Message
              </th>
              <th className="w-[14%] px-3 py-2.5 text-left text-xs font-medium uppercase tracking-wider text-zinc-600">
                Source
              </th>
              <th className="w-[18%] px-3 py-2.5 text-left text-xs font-medium uppercase tracking-wider text-zinc-600">
                Timestamp
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
            {logs.map((log) => (
              <tr key={log.id} className="transition-colors hover:bg-zinc-800/30">
                <td className="px-3 py-2 align-top">
                  <span
                    className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium uppercase ${get_badge_style(
                      log.level,
                    )}`}
                  >
                    {log.level}
                  </span>
                </td>
                <td className="px-3 py-2 align-top font-mono text-xs leading-relaxed text-zinc-400">
                  <span className="line-clamp-2">{log.message}</span>
                </td>
                <td className="truncate px-3 py-2 align-top text-xs text-zinc-600">
                  {log.source || "—"}
                </td>
                <td className="truncate px-3 py-2 align-top text-xs text-zinc-600">
                  {log.timestamp || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default LogTable;
