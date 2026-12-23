import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  QrCode,
  Camera,
  PenTool,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { Badge, Button, toast } from "@/shared/ui";
import { useWorkStore } from "../useWorkStore";

// ----------------------------------------------------
// Login Page Component (Simple Indian English)
// ----------------------------------------------------

export default function LoginPage() {
  const navigate = useNavigate();
  const { users, roles, login, loginAsUser } = useWorkStore();

  const [identifier, setIdentifier] = useState("udaysing.sutar@vishwakarmagroups.com");
  const [password, setPassword] = useState("demo1234");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    const result = login(identifier, password);
    if (!result.ok) {
      setError(result.error || "Login failed. Please check details.");
      toast.error(result.error || "Login failed.");
      return;
    }
    toast.success("Login successful! Welcome back.");
    navigate("/", { replace: true });
  };

  const handleQuickRoleLogin = (userId: string, name: string) => {
    loginAsUser(userId);
    toast.success(`Logged in as ${name}`);
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 flex flex-col lg:flex-row">
      {/* Left Brand & Simple 4-Step Guide Panel */}
      <div className="lg:w-1/2 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-8 md:p-12 flex flex-col justify-between gap-8">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-3">
            <img
              src={`${import.meta.env.BASE_URL}vishwakarma-logo.jpg`}
              alt="Vishwakarma Group logo"
              className="w-11 h-11 rounded-2xl object-cover shadow-lg"
            />
            <div>
              <p className="text-lg font-bold tracking-tight leading-none">Vishwa IWMS</p>
              <p className="text-xs text-blue-200 mt-1">Simple Factory Work & QR Tracking</p>
            </div>
          </div>

          <div className="space-y-2 max-w-md pt-4">
            <h1 className="text-2xl md:text-3xl font-bold leading-tight">
              Easy Daily Work Tracking for Everyone
            </h1>
            <p className="text-sm text-slate-300">
              Start jobs with QR sticker, take photos, sign with finger, and finish work with supervisor OK.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg pt-2">
            {[
              { icon: QrCode, num: "1", title: "Scan QR Sticker", desc: "Scan machine or job sticker to start" },
              { icon: Camera, num: "2", title: "Take Photo", desc: "Click before & after work photo" },
              { icon: PenTool, num: "3", title: "Sign with Finger", desc: "Quick digital sign on mobile" },
              { icon: CheckCircle2, num: "4", title: "Supervisor OK", desc: "Job checked & marked Done" },
            ].map((step) => (
              <div
                key={step.num}
                className="rounded-xl bg-white/10 border border-white/10 p-3.5 backdrop-blur-sm space-y-1"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {step.num}
                  </span>
                  <step.icon className="w-4 h-4 text-blue-300" />
                  <span className="text-xs font-bold">{step.title}</span>
                </div>
                <p className="text-[11px] text-slate-300">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Role-based safe access • No passwords stored in browser</span>
        </div>
      </div>

      {/* Right Login Form & Quick Demo Role Picker */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 md:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 shadow-sm space-y-5">
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Login to Your Account</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enter your Email or Employee Code to open your dashboard.
              </p>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 dark:bg-rose-950/40 dark:border-rose-800 px-3 py-2.5 text-xs font-medium text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <label className="block space-y-1.5 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Email or Employee Code
                </span>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="e.g. EMP-005 or name@vishwa-ind.com"
                    className="w-full h-11 pl-10 pr-3 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </label>

              <label className="block space-y-1.5 text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Password
                </span>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full h-11 pl-10 pr-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </label>

              <Button type="submit" variant="primary" size="lg" fullWidth leftIcon={<LogIn className="w-4 h-4" />}>
                Login
              </Button>
              <p className="text-[11px] text-center text-slate-500 dark:text-slate-400">
                Demo password for all accounts: <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">demo1234</span>
              </p>
            </form>
          </div>

          {/* One-Tap Demo Role Login */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                Quick Demo Login (Tap Any Role)
              </p>
              <Badge variant="info" size="sm">Demo</Badge>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {users.slice(0, 5).map((u) => {
                const role = roles.find((r) => r.id === u.roleId);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => handleQuickRoleLogin(u.id, u.name)}
                    className="text-left rounded-xl border border-slate-200 dark:border-slate-700 hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 p-2.5 transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {role?.name || "Role"}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {u.name} • {u.employeeCode}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
