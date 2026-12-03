
import { useState, useEffect, useRef } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { login, registerUser, googleLogin } from "./api/authApi";
import Particles from "./components/Particles";
import { FaGithub } from "react-icons/fa";

function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const mode = searchParams.get("mode") || "login";
  const isLogin = mode === "login";

  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const googleButtonRef = useRef(null);

  // Initialize Google Sign-In
  useEffect(() => {
    let attempts = 0;

    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !googleButtonRef.current) {
        return false;
      }

      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

      if (!clientId) {
        setError("Google Client ID is missing.");
        return true;
      }

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response) => {
          try {
            setError("");
            setLoading(true);

            await googleLogin(response.credential);
            navigate("/dashboard");
          } catch (err) {
            setError(err.message);
          } finally {
            setLoading(false);
          }
        }
      });

      window.google.accounts.id.renderButton(
        googleButtonRef.current,
        {
          theme: "filled_black",
          size: "large",
          text: "continue_with",
          shape: "rectangular",
          width: 300
        }
      );

      return true;
    };

    const interval = setInterval(() => {
      attempts++;

      if (initializeGoogle() || attempts >= 50) {
        clearInterval(interval);
      }
    }, 200);

    return () => clearInterval(interval);
  }, [navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        await login(email, password);
        navigate("/dashboard");
      } else {
        if (password !== confirmPassword) {
          setError("Passwords do not match");
          setLoading(false);
          return;
        }

        await registerUser(email, name, password);
        await login(email, password);
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex justify-center items-center px-4 relative overflow-hidden">
      <Particles />

      <div className="relative z-10 w-full max-w-md bg-zinc-900/80 p-8 rounded-2xl border border-zinc-800 shadow-2xl backdrop-blur-xl">

        <div className="text-center mb-6">
          <Link
            to="/"
            className="inline-block mb-4 text-xs font-semibold text-zinc-500 hover:text-white transition-colors"
          >
            &larr; Back to Home
          </Link>

          <h2 className="text-3xl font-bold text-white">
            {isLogin ? "Welcome back" : "Create an account"}
          </h2>

          <p className="mt-2 text-sm text-zinc-400">
            {isLogin
              ? "Log in to your account to continue"
              : "Sign up to start analyzing logs"}
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-500/10 border border-red-500/20 p-3 text-sm text-red-400 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1">
              Email
            </label>

            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg bg-zinc-950/50 border border-zinc-800 px-4 py-2 text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors"
              placeholder="Enter your email"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">
                Full Name
              </label>

              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg bg-zinc-950/50 border border-zinc-800 px-4 py-2 text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors"
                placeholder="Enter your full name"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-zinc-300 mb-1">
              Password
            </label>

            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg bg-zinc-950/50 border border-zinc-800 px-4 py-2 text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors"
              placeholder="Enter your password"
            />
          </div>

          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-1">
                Confirm Password
              </label>

              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full rounded-lg bg-zinc-950/50 border border-zinc-800 px-4 py-2 text-white placeholder-zinc-500 focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 transition-colors"
                placeholder="Confirm your password"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-zinc-100 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Log In"
                : "Sign Up"}
          </button>
        </form>

        <div className="mt-5">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-800"></div>
            </div>

            <div className="relative flex justify-center text-sm">
              <span className="bg-zinc-900 px-2 text-zinc-500">
                Or continue with
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">

            {/* Google Sign-In button */}
            <div
              ref={googleButtonRef}
              className="flex w-full justify-center"
            ></div>

            {/* GitHub button - not connected yet */}
            <button
              type="button"
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-800 bg-zinc-950/50 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-zinc-800 transition-colors"
            >
              <FaGithub className="h-4 w-4" />
              GitHub
            </button>

          </div>
        </div>

        <div className="mt-6 text-center text-sm text-zinc-500">
          {isLogin ? (
            <p>
              Don't have an account?{" "}
              <Link
                to="/auth?mode=signup"
                className="text-white hover:underline"
              >
                Sign up
              </Link>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <Link
                to="/auth?mode=login"
                className="text-white hover:underline"
              >
                Log in
              </Link>
            </p>
          )}
        </div>

      </div>
    </div>
  );
}

export default AuthPage;
