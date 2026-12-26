
import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Building2,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  LoaderCircle,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const Register = () => {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState({});

  const passwordRules = useMemo(
    () => [
      {
        label: "At least 8 characters",
        valid: formData.password.length >= 8,
      },
      {
        label: "One uppercase letter",
        valid: /[A-Z]/.test(formData.password),
      },
      {
        label: "One lowercase letter",
        valid: /[a-z]/.test(formData.password),
      },
      {
        label: "One number",
        valid: /[0-9]/.test(formData.password),
      },
      {
        label: "One special character",
        valid: /[^A-Za-z0-9]/.test(formData.password),
      },
    ],
    [formData.password]
  );

  const passwordStrength = passwordRules.filter(
    (rule) => rule.valid
  ).length;

  const strengthLabels = ["Very weak", "Weak", "Fair", "Good", "Strong"];

  const validateField = (name, value) => {
    switch (name) {
      case "fullName":
        if (!value.trim()) return "Full name is required.";
        if (value.trim().length < 3)
          return "Full name must contain at least 3 characters.";
        if (value.trim().length > 60)
          return "Full name cannot exceed 60 characters.";
        return "";

      case "email":
        if (!value.trim()) return "Email address is required.";
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
          return "Enter a valid email address.";
        return "";

      case "phone":
        if (!value.trim()) return "Phone number is required.";
        if (!/^\+?[0-9]{9,15}$/.test(value.trim()))
          return "Enter a valid phone number (9–15 digits).";
        return "";

      case "password":
        if (!value) return "Password is required.";
        if (value.length < 8) return "At least 8 characters are required.";
        if (!/[A-Z]/.test(value))
          return "Include at least one uppercase letter.";
        if (!/[a-z]/.test(value))
          return "Include at least one lowercase letter.";
        if (!/[0-9]/.test(value))
          return "Include at least one number.";
        if (!/[^A-Za-z0-9]/.test(value))
          return "Include at least one special character.";
        return "";

      case "confirmPassword":
        if (!value) return "Please confirm your password.";
        if (value !== formData.password)
          return "Passwords do not match.";
        return "";

      default:
        return "";
    }
  };

  const errors = useMemo(() => {
    const result = {};

    Object.keys(formData).forEach((field) => {
      result[field] = validateField(field, formData[field]);
    });

    return result;
  }, [formData]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleBlur = (event) => {
    const { name } = event.target;

    setTouched((previous) => ({
      ...previous,
      [name]: true,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const allTouched = Object.keys(formData).reduce(
      (result, field) => ({
        ...result,
        [field]: true,
      }),
      {}
    );

    setTouched(allTouched);
    setError("");

    const hasErrors = Object.values(errors).some(Boolean);

    if (hasErrors) {
      setError("Please correct the highlighted fields.");
      return;
    }

    setLoading(true);

    try {
      const response = await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      });

      if (response.user.role !== "resident") {
        throw new Error("Registration returned an unexpected account role.");
      }

      navigate("/resident/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-xl border bg-white py-3.5 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
      touched[field] && errors[field]
        ? "border-red-300 focus:border-red-500 focus:ring-red-500/10"
        : "border-slate-200 focus:border-emerald-500 focus:ring-emerald-500/10"
    }`;

  const renderFieldError = (field) =>
    touched[field] && errors[field] ? (
      <p className="mt-1.5 text-xs text-red-600">{errors[field]}</p>
    ) : null;

  return (
    <main className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      {/* Branding section */}
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-slate-950 p-10 text-white lg:flex xl:p-16">
        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500">
            <Building2 size={27} />
          </div>

          <span className="text-2xl font-bold tracking-tight">
            Civic<span className="text-emerald-400">Fix</span>
          </span>
        </Link>

        <div className="relative z-10 max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm font-medium text-emerald-300">
            <ShieldCheck size={16} />
            Join your community
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            Make your voice
            <br />
            <span className="text-emerald-400">matter.</span>
          </h1>

          <p className="mt-6 max-w-md text-base leading-8 text-slate-400">
            Create your CivicFix account and become part of a community
            working together to identify problems and improve local services.
          </p>

          <div className="mt-10 space-y-5">
            {[
              "Report problems in your neighborhood.",
              "Track reports and resolution progress.",
              "Stay connected with your local administration.",
            ].map((item) => (
              <div key={item} className="flex items-center gap-3">
                <CheckCircle2
                  size={19}
                  className="shrink-0 text-emerald-400"
                />
                <span className="text-sm text-slate-300">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 border-t border-white/10 pt-6 text-sm text-slate-500">
          © {new Date().getFullYear()} CivicFix · Smart Community Management
        </div>
      </section>

      {/* Registration form */}
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          {/* Mobile branding */}
          <Link to="/" className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Building2 size={24} />
            </div>

            <span className="text-2xl font-bold text-slate-900">
              Civic<span className="text-emerald-600">Fix</span>
            </span>
          </Link>

          <div className="mb-7">
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-emerald-600">
              Get started
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Create your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Register as a resident to start making a difference in your
              community.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Full name */}
            <div>
              <label
                htmlFor="fullName"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Full name
              </label>

              <div className="relative">
                <UserRound
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="fullName"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  maxLength={60}
                  className={inputClass("fullName")}
                />
              </div>

              {renderFieldError("fullName")}
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("email")}
                />
              </div>

              {renderFieldError("email")}
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Phone number
              </label>

              <div className="relative">
                <Phone
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="e.g. 0912345678"
                  value={formData.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("phone")}
                />
              </div>

              {renderFieldError("phone")}
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("password")}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>

              {renderFieldError("password")}

              {/* Password strength */}
              {formData.password && (
                <div className="mt-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      Password strength
                    </span>

                    <span
                      className={`text-xs font-semibold ${
                        passwordStrength === 5
                          ? "text-emerald-600"
                          : "text-slate-500"
                      }`}
                    >
                      {strengthLabels[passwordStrength - 1] || "Very weak"}
                    </span>
                  </div>

                  <div className="flex gap-1.5">
                    {passwordRules.map((rule, index) => (
                      <div
                        key={rule.label}
                        className={`h-1.5 flex-1 rounded-full ${
                          rule.valid ? "bg-emerald-500" : "bg-slate-200"
                        }`}
                      />
                    ))}
                  </div>

                  <div className="mt-3 space-y-1.5">
                    {passwordRules.map((rule) => (
                      <div
                        key={rule.label}
                        className="flex items-center gap-2 text-xs"
                      >
                        {rule.valid ? (
                          <CheckCircle2
                            size={14}
                            className="text-emerald-600"
                          />
                        ) : (
                          <XCircle size={14} className="text-slate-300" />
                        )}

                        <span
                          className={
                            rule.valid ? "text-emerald-700" : "text-slate-500"
                          }
                        >
                          {rule.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Confirm password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Confirm password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Enter your password again"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={inputClass("confirmPassword")}
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword((previous) => !previous)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>

              {renderFieldError("confirmPassword")}
            </div>

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle size={19} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <LoaderCircle size={19} className="animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create resident account
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <div className="mt-7 border-t border-slate-200 pt-6 text-center">
            <p className="text-sm text-slate-500">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-emerald-700 transition hover:text-emerald-800"
              >
                Sign in
              </Link>
            </p>
          </div>

          <p className="mt-6 text-center text-xs leading-5 text-slate-400">
            By creating an account, you agree to use CivicFix responsibly
            and provide accurate information.
          </p>
        </div>
      </section>
    </main>
  );
};

export default Register;
