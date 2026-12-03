import { HiOutlineCpuChip, HiOutlineMagnifyingGlass } from "react-icons/hi2";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function JsonNode({ value, name, isLast }) {
  const isObject = value !== null && typeof value === "object";
  const isArray = Array.isArray(value);

  if (!isObject) {
    let colorClass = "text-blue-400 font-medium";
    if (typeof value === "string") colorClass = "text-emerald-400";
    if (typeof value === "boolean") colorClass = "text-amber-400 font-medium";
    if (value === null) colorClass = "text-zinc-600 italic";

    return (
      <div className="pl-4">
        {name && (
          <span className="mr-1 font-medium text-indigo-400">"{name}":</span>
        )}
        <span className={colorClass}>
          {typeof value === "string" ? `"${value}"` : String(value)}
        </span>
        {!isLast && <span className="text-zinc-700">,</span>}
      </div>
    );
  }

  const entries = Object.entries(value);
  const brackets = isArray ? ["[", "]"] : ["{", "}"];

  return (
    <div className={name ? "pl-4" : ""}>
      {name && (
        <span className="mr-1 font-medium text-indigo-400">"{name}":</span>
      )}
      <span className="font-bold text-zinc-500">{brackets[0]}</span>
      <div>
        {entries.map(([key, val], idx) => (
          <JsonNode
            key={key}
            name={isArray ? null : key}
            value={val}
            isLast={idx === entries.length - 1}
          />
        ))}
      </div>
      <span className="font-bold text-zinc-500">{brackets[1]}</span>
      {!isLast && <span className="text-zinc-700">,</span>}
    </div>
  );
}

function JsonViewer({ data }) {
  let parsed;
  try {
    const cleaned =
      typeof data === "string"
        ? data.replace(/```json\n?|\n?```/g, "").trim()
        : data;
    parsed = typeof cleaned === "string" ? JSON.parse(cleaned) : cleaned;
  } catch {
    return (
      <pre className="whitespace-pre-wrap wrap-break-word font-mono text-xs leading-relaxed text-zinc-400">
        {data}
      </pre>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-5 font-mono text-xs leading-relaxed text-zinc-400">
      <JsonNode value={parsed} isLast={true} />
    </div>
  );
}

function AnalysisPanel({ analysis, loading, onTrigger, hasBatch }) {
  function render_status_badge(status) {
    const s = (status || "PENDING").toUpperCase();
    const styles =
      s === "SUCCESS"
        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
        : s === "FAILURE"
          ? "bg-red-500/10 text-red-400 border-red-500/20"
          : "bg-amber-500/10 text-amber-400 border-amber-500/20";

    return (
      <span
        className={`inline-block rounded-full border px-2 py-0.5 text-xs font-medium uppercase ${styles}`}
      >
        {s}
      </span>
    );
  }

  return (
    <div
      className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/50"
      id="analysis-panel"
    >
      <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-3">
        <h3 className="flex items-center gap-1.5 text-sm font-medium text-zinc-300">
          <HiOutlineCpuChip className="h-4 w-4 text-zinc-600" />
          AI Analysis
        </h3>
        <button
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          onClick={onTrigger}
          disabled={loading}
          id="analyze-btn"
        >
          {loading ? (
            <>
              <AiOutlineLoading3Quarters className="h-3 w-3 animate-spin" />
              Analyzing…
            </>
          ) : (
            <>
              <HiOutlineMagnifyingGlass className="h-3.5 w-3.5" />
              Run analysis
            </>
          )}
        </button>
      </div>

      {!hasBatch && (
        <div className="p-6 text-center text-sm text-zinc-600">
          Upload a log file to unlock AI analysis.
        </div>
      )}

      {analysis && (
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-500">
            <span className="flex items-center gap-1.5">
              Status: {render_status_badge(analysis.status)}
            </span>
            {analysis.completed_at && (
              <span className="text-xs text-zinc-600">
                Completed: {new Date(analysis.completed_at).toLocaleString()}
              </span>
            )}
          </div>

          {analysis.status === "FAILURE" && analysis.error_message && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              <strong>Error:</strong> {analysis.error_message}
            </div>
          )}

          {analysis.findings && analysis.status === "SUCCESS" && (
            <div className="space-y-2">
              <h4 className="text-xs font-medium uppercase tracking-wider text-zinc-600">
                Structured analysis
              </h4>
              <JsonViewer data={analysis.findings} />
            </div>
          )}
        </div>
      )}

      {loading && !analysis && (
        <div className="flex flex-col items-center gap-2 py-12 text-zinc-500">
          <AiOutlineLoading3Quarters className="h-5 w-5 animate-spin text-blue-400" />
          <p className="text-sm">
            Analyzing your logs…
          </p>
        </div>
      )}
    </div>
  );
}

export default AnalysisPanel;
