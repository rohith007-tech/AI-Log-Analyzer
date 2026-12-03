import {
  HiOutlineSparkles,
  HiOutlineShieldCheck,
  HiOutlineArrowRightOnRectangle,
  HiOutlineChevronDoubleLeft,
  HiOutlineChevronDoubleRight,
  HiOutlinePlus,
  HiOutlineDocumentText
} from "react-icons/hi2";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { logout } from "./api/authApi";
import { fetchUserHistory } from "./api/logApi";
import FileUploader from "./components/FileUploader";
import LogTable from "./components/LogTable";
import AnalysisPanel from "./components/AnalysisPanel";
import StatusBar from "./components/StatusBar";
import Particles from "./components/Particles";
import ChatPanel from "./components/ChatPanel";
import { useLogUpload } from "./hooks/useLogUpload";
import { useLogs } from "./hooks/useLogs";
import { useAnalysis } from "./hooks/useAnalysis";

function Dashboard() {
  const navigate = useNavigate();
  const { upload, uploading, error: uploadError, batchId, setBatchId } = useLogUpload();
  const { logs, loading: logsLoading, error: logsError, loadLogs, clearLogs } = useLogs();
  const {
    analysis,
    loading: analysisLoading,
    error: analysisError,
    startAnalysis,
    clearAnalysis,
  } = useAnalysis();

  const [history, setHistory] = useState([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    fetchUserHistory()
      .then(data => setHistory(data.history || []))
      .catch(err => console.error("History fetch error:", err));
  }, [batchId]); // Refresh history when a new batch is uploaded

  function handleSelectHistory(id) {
    if (id) {
      setBatchId(id);
      loadLogs(id);
    }
  }

  function handleNewBatch() {
    setBatchId(null);
    clearLogs();
    clearAnalysis();
  }

  async function handle_upload(file) {
    const newBatchId = await upload(file);
    if (newBatchId) {
      loadLogs(newBatchId);
    }
  }

  function handle_analyze() {
    if (batchId) {
      startAnalysis(batchId);
    }
  }

  const displayError = uploadError || logsError || analysisError;
  const hasBatch = !!batchId;
  const hasLogs = logs && logs.length > 0;
  const showLogsSection = hasBatch || logsLoading || hasLogs;
  const showAnalysisSection = showLogsSection;

  async function handleLogout() {
    await logout();
    navigate("/");
  }

  return (
    <div className="flex h-screen bg-zinc-950 text-zinc-100 overflow-hidden">
      <Particles />

      {/* ── Sidebar ── */}
      <div className={`relative z-20 flex flex-col border-r border-zinc-800 bg-zinc-950/80 backdrop-blur-md transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-16'}`}>
        <div className={`p-4 border-b border-zinc-800 flex items-center ${isSidebarOpen ? 'justify-between' : 'justify-center flex-col gap-4'}`}>
          {isSidebarOpen ? (
            <>
              <span className="font-semibold tracking-wide text-zinc-300">History</span>
              <div className="flex items-center gap-2">
                <button 
                  onClick={handleNewBatch}
                  className="text-xs bg-zinc-800 hover:bg-zinc-700 px-2 py-1 rounded text-zinc-300 transition-colors"
                >
                  + New
                </button>
                <button onClick={() => setIsSidebarOpen(false)} className="text-zinc-500 hover:text-zinc-300 transition-colors" title="Collapse Sidebar">
                  <HiOutlineChevronDoubleLeft className="h-4 w-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              <button onClick={() => setIsSidebarOpen(true)} className="text-zinc-500 hover:text-zinc-300 transition-colors" title="Expand Sidebar">
                <HiOutlineChevronDoubleRight className="h-5 w-5" />
              </button>
              <button 
                onClick={handleNewBatch}
                className="text-zinc-300 hover:text-white transition-colors"
                title="New Log"
              >
                <HiOutlinePlus className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
        
        <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scroll">
          {history.length === 0 ? (
            isSidebarOpen && <p className="text-xs text-zinc-500 p-2 text-center mt-4">No past logs</p>
          ) : (
            history.map((b) => {
              const isActive = b.batch_id === batchId;
              return (
                <button
                  key={b.batch_id}
                  onClick={() => handleSelectHistory(b.batch_id)}
                  title={!isSidebarOpen ? b.filename : ""}
                  className={`w-full flex items-center text-left transition-colors ${
                    isSidebarOpen ? 'px-3 py-2.5 rounded-lg' : 'justify-center py-2.5 rounded-xl'
                  } text-sm ${
                    isActive 
                      ? "bg-zinc-800 text-white" 
                      : "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-300"
                  }`}
                >
                  <HiOutlineDocumentText className={`shrink-0 ${isSidebarOpen ? 'mr-3 h-4 w-4' : 'h-5 w-5'}`} />
                  {isSidebarOpen && (
                    <div className="overflow-hidden">
                      <div className="truncate font-medium">{b.filename}</div>
                      <div className="text-[10px] text-zinc-500 mt-0.5">
                        {new Date(b.created_at).toLocaleDateString()}
                      </div>
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        <div className={`border-t border-zinc-800 flex justify-center ${isSidebarOpen ? 'p-4' : 'py-4'}`}>
          <button 
            onClick={handleLogout}
            title="Logout"
            className={`flex items-center justify-center bg-zinc-900 text-zinc-300 hover:bg-zinc-800 transition-all duration-300 ${
              isSidebarOpen 
                ? "w-full rounded-lg px-3 py-2.5 text-sm font-medium gap-2" 
                : "h-10 w-10 shrink-0 rounded-full"
            }`}
          >
            <HiOutlineArrowRightOnRectangle className={`shrink-0 ${isSidebarOpen ? 'h-4 w-4' : 'h-5 w-5'}`} />
            {isSidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div className="relative z-10 flex-1 overflow-y-auto custom-scroll">
        <div className="mx-auto flex w-full max-w-4xl flex-col px-4 py-8 sm:px-6 min-h-full">
          
          {/* ── Header ── */}
          <header className="mb-8 text-center mt-4">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs font-medium uppercase tracking-widest text-zinc-400">
              <HiOutlineShieldCheck className="h-3.5 w-3.5" />
              AI log analyzer
            </div>
            <h1
              id="app-title"
              className="text-3xl font-semibold tracking-tight text-white sm:text-4xl"
            >
              Read logs faster.
            </h1>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-zinc-500">
              Upload a log file, inspect parsed entries, and run AI analysis —
              each step opens as you go.
            </p>
          </header>

          {/* ── Step 1 — Upload ── */}
          <section
            className={`transition-all duration-500 ${
              showLogsSection ? "mb-8" : "my-auto"
            }`}
          >
            <div className="mx-auto w-full max-w-xl">
              <StatusBar batchId={batchId} error={displayError} />
              <div className="mt-4">
                <FileUploader onUpload={handle_upload} uploading={uploading} />
              </div>
            </div>
          </section>

          {/* ── Step 2 — Logs ── */}
          {showLogsSection && (
            <section className="mb-8 animate-fade-in">
              <LogTable logs={logs} loading={logsLoading} />
            </section>
          )}

          {/* ── Step 3 — Analysis ── */}
          {showAnalysisSection && (
            <section className="mb-8 animate-fade-in">
              <AnalysisPanel
                analysis={analysis}
                loading={analysisLoading}
                onTrigger={handle_analyze}
                hasBatch={hasBatch}
              />
            </section>
          )}

          {/* ── Step 4 — Chat ── */}
          {hasBatch && (
            <section className="mb-8 animate-fade-in">
              <ChatPanel batchId={batchId} />
            </section>
          )}

          {/* ── Footer ── */}
          <footer className="mt-auto pt-8 pb-4 text-center text-xs text-zinc-600">
            <span className="inline-flex items-center gap-1">
              <HiOutlineSparkles className="h-3 w-3" />
              Powered by Gemini
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
