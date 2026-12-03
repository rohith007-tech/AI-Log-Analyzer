import { Link } from "react-router-dom";
import { HiOutlineSparkles, HiOutlineShieldCheck, HiOutlineDocumentText, HiOutlineChatBubbleLeftRight } from "react-icons/hi2";
import Particles from "./components/Particles";

function LandingPage() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col justify-center items-center px-4 relative overflow-hidden">
      <Particles />
      <div className="relative z-10 mx-auto max-w-4xl text-center flex flex-col items-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm font-medium uppercase tracking-widest text-zinc-400">
          <HiOutlineShieldCheck className="h-4 w-4" />
          AI log analyzer
        </div>
        
        <h1 className="text-5xl font-bold tracking-tight text-white sm:text-7xl mb-6">
          Unleash the power of AI <br /> on your log files.
        </h1>
        
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-zinc-400 mb-10">
          Upload large log files, detect anomalies instantly, and chat with an AI assistant specifically trained on your data. Save hours of debugging time with contextual intelligence.
        </p>

        <div className="flex gap-4 mb-16">
          <Link to="/auth?mode=signup" className="rounded-lg bg-zinc-100 px-6 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-200 transition-colors">
            Get Started
          </Link>
          <Link to="/auth?mode=login" className="rounded-lg border border-zinc-700 bg-zinc-900 px-6 py-3 text-sm font-medium text-white hover:bg-zinc-800 transition-colors">
            Log In
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left w-full max-w-4xl border-t border-zinc-800 pt-12">
          <div className="bg-zinc-900/50 p-6 rounded-xl border border-zinc-800">
            <HiOutlineDocumentText className="h-8 w-8 text-zinc-400 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Smart Parsing</h3>
            <p className="text-zinc-500 text-sm">Upload any log format and our tool will structure the data cleanly for easy scanning and sorting.</p>
          </div>
          <div className="bg-zinc-900/50 p-6 rounded-xl border border-zinc-800">
            <HiOutlineSparkles className="h-8 w-8 text-zinc-400 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">AI Analysis</h3>
            <p className="text-zinc-500 text-sm">Automatically extract anomalies, errors, and warnings with detailed AI-generated solutions.</p>
          </div>
          <div className="bg-zinc-900/50 p-6 rounded-xl border border-zinc-800">
            <HiOutlineChatBubbleLeftRight className="h-8 w-8 text-zinc-400 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">Chat Assistant</h3>
            <p className="text-zinc-500 text-sm">Ask natural language questions about your logs and get precise answers powered by Gemini.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;
