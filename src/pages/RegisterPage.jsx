import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import { register as registerApi } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import Layout from "../layouts/Layout";
import { Cat } from "lucide-react";

const LANGUAGES = [
  { code: "uk", label: "Українська 🇺🇦" },
  { code: "en", label: "English 🇺🇸" },
  { code: "pt", label: "Português 🇵🇹" },
  { code: "es", label: "Español 🇪🇸" },
  { code: "de", label: "Deutsch 🇩🇪" },
  { code: "fr", label: "Français 🇫🇷" },
];

function RegisterPage() {
  const navigate = useNavigate();
  const { t } = useAuth();

  const registerSchema = z
    .object({
      username: z.string().min(4, t("register.errors.shortUsername")),
      phoneNumber: z
        .string()
        .regex(/^\+?[0-9]{10,12}$/, t("register.errors.invalidPhone")),
      languageCode: z.string(),
      password: z.string().min(6, t("register.errors.shortPassword")),
      repeatPassword: z.string().min(1, t("register.errors.emptyFields")),
    })
    .refine((data) => data.password === data.repeatPassword, {
      message: t("register.errors.passwordMismatch"),
      path: ["repeatPassword"],
    });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      languageCode: "uk",
    },
  });

  const onSubmit = async (data) => {
    try {
      await registerApi({
        username: data.username,
        password: data.password,
        phoneNumber: data.phoneNumber,
        languageCode: data.languageCode,
      });

      toast.success("Реєстрація успішна! ✨");
      navigate("/login");
    } catch (error) {
      console.error(error);
      const serverError = error.response?.data;

      if (serverError?.includes("exists")) {
        toast.error(t("register.errors.userExists"));
      } else {
        toast.error(t("register.errors.general"));
      }
    }
  };

  return (
    <Layout>
      <div className="w-full max-w-md rounded-[36px] border border-white/50 bg-white/75 backdrop-blur-2xl p-8 shadow-[0_25px_80_rgba(14,165,233,0.18)]">
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-5">
            <div className="absolute inset-0 blur-2xl bg-cyan-300 opacity-40 rounded-full"></div>
            <div className="relative w-24 h-24 rounded-[28px] bg-gradient-to-br from-sky-500 via-cyan-400 to-teal-300 flex items-center justify-center shadow-xl border border-white/40">
              <Cat className="text-white w-12 h-12" />
            </div>
          </div>
          <h1 className="text-5xl font-black tracking-tight bg-gradient-to-r from-sky-600 to-cyan-500 bg-clip-text text-transparent">
            {t("register.title")}
          </h1>
          <p className="text-zinc-500 mt-3 text-center leading-relaxed">
            {t("register.subtitle")}
          </p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-4"
        >
          <div>
            <input
              {...register("username")}
              placeholder={t("register.username")}
              className={`w-full bg-white text-zinc-700 px-5 py-4 rounded-2xl outline-none border transition-all shadow-sm ${
                errors.username
                  ? "border-red-400"
                  : "border-sky-100 focus:border-sky-400"
              }`}
            />
            {errors.username && (
              <p className="text-red-500 text-xs mt-1 ml-2">
                {errors.username.message}
              </p>
            )}
          </div>

          <div>
            <input
              {...register("phoneNumber")}
              type="tel"
              placeholder={t("register.phone")}
              className={`w-full bg-white text-zinc-700 px-5 py-4 rounded-2xl outline-none border transition-all shadow-sm ${
                errors.phoneNumber
                  ? "border-red-400"
                  : "border-sky-100 focus:border-sky-400"
              }`}
            />
            {errors.phoneNumber && (
              <p className="text-red-500 text-xs mt-1 ml-2">
                {errors.phoneNumber.message}
              </p>
            )}
          </div>

          <div className="relative">
            <select
              {...register("languageCode")}
              className="w-full bg-white text-zinc-700 px-5 py-4 rounded-2xl outline-none border border-sky-100 focus:border-sky-400 transition-all shadow-sm appearance-none cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
            <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-sky-500">
              ▼
            </div>
          </div>

          <div>
            <input
              {...register("password")}
              type="password"
              placeholder={t("register.password")}
              className={`w-full bg-white text-zinc-700 px-5 py-4 rounded-2xl outline-none border transition-all shadow-sm ${
                errors.password
                  ? "border-red-400"
                  : "border-sky-100 focus:border-sky-400"
              }`}
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1 ml-2">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <input
              {...register("repeatPassword")}
              type="password"
              placeholder={t("register.repeatPassword")}
              className={`w-full bg-white text-zinc-700 px-5 py-4 rounded-2xl outline-none border transition-all shadow-sm ${
                errors.repeatPassword
                  ? "border-red-400"
                  : "border-sky-100 focus:border-sky-400"
              }`}
            />
            {errors.repeatPassword && (
              <p className="text-red-500 text-xs mt-1 ml-2">
                {errors.repeatPassword.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="group relative overflow-hidden mt-3 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-sky-500 to-cyan-500 shadow-xl transition-all hover:scale-[1.02] active:scale-[0.99] disabled:opacity-70"
          >
            <span className="relative z-10">
              {isSubmitting ? "..." : t("register.submit")}
            </span>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-white/10"></div>
          </button>
        </form>

        <footer className="mt-6 text-center">
          <p className="text-zinc-500 text-sm">{t("register.hasAccount")}</p>
          <Link
            to="/login"
            className="mt-2 inline-block text-sky-600 font-bold hover:text-cyan-500 transition"
          >
            {t("register.loginLink")}
          </Link>
        </footer>
      </div>
    </Layout>
  );
}

export default RegisterPage;
