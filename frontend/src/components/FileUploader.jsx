import { useState, useRef } from "react";
import { HiOutlineCloudArrowUp } from "react-icons/hi2";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

function FileUploader({ onUpload, uploading }) {
    const [dragActive, setDragActive] = useState(false);
    const inputRef = useRef(null);

    function handle_drag(e) {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    }

    function handle_drop(e) {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            onUpload(e.dataTransfer.files[0]);
        }
    }

    function handle_change(e) {
        if (e.target.files && e.target.files[0]) {
            onUpload(e.target.files[0]);
        }
    }

    return (
        <div
            className={`group relative cursor-pointer rounded-2xl border-2 border-dashed p-8 text-center transition-all duration-200 ${
                dragActive
                ? "border-blue-500 bg-blue-500/5"
                : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-600 hover:bg-zinc-900"
            }`}
            onDragEnter={handle_drag}
            onDragOver={handle_drag}
            onDragLeave={handle_drag}
            onDrop={handle_drop}
            onClick={() => !uploading && inputRef.current?.click()}
        >
        <input
            ref={inputRef}
            type="file"
            accept=".log,.txt,.csv"
            onChange={handle_change}
            className="hidden"
            id="log-file-input"
        />

        <HiOutlineCloudArrowUp
            className={`mx-auto mb-4 h-10 w-10 transition-colors ${
            dragActive ? "text-blue-400" : "text-zinc-600 group-hover:text-zinc-400"
            }`}
        />

        <p className="text-sm font-medium text-zinc-200">
            {uploading ? "Uploading…" : "Drop a log file here or click to browse"}
        </p>

        <div className="mt-3 flex justify-center gap-2 text-xs text-zinc-600">
            <span className="rounded-full border border-zinc-800 px-2.5 py-0.5">.log</span>
            <span className="rounded-full border border-zinc-800 px-2.5 py-0.5">.txt</span>
            <span className="rounded-full border border-zinc-800 px-2.5 py-0.5">.csv</span>
        </div>

        {uploading && (
            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-blue-400">
            <AiOutlineLoading3Quarters className="h-3.5 w-3.5 animate-spin" />
            Processing…
            </div>
        )}
    </div>
  );
}

export default FileUploader;
