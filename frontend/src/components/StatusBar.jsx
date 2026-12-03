import {
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineInformationCircle,
} from "react-icons/hi2";

function StatusBar({ batchId, error }) {
  if (error) {
    return (
      <div
        className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
        id="status-bar"
      >
        <HiOutlineExclamationTriangle className="h-4 w-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  if (batchId) {
    return (
      <div
        className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400"
        id="status-bar"
      >
        <HiOutlineCheckCircle className="h-4 w-4 shrink-0" />
        <span>Batch ready — scroll down to view logs and run analysis.</span>
      </div>
    );
  }

  return (
    <div
      className="flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-zinc-500"
      id="status-bar"
    >
      <HiOutlineInformationCircle className="h-4 w-4 shrink-0" />
      <span>Upload a log file to begin.</span>
    </div>
  );
}

export default StatusBar;
