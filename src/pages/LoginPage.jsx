import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { login, me } from "../api/authApi";
import { useAuth } from "../context/AuthContext";
import Layout from "../layouts/Layout";
import { Cat } from "lucide-react";

function LoginPage() {
  const navigate = useNavigate();
  const { setUser, t } = useAuth();

  const loginSchema = z.object({
    username: z.string().min(1, t("auth.errors.emptyFields")),
    password: z.string().min(1, t("auth.errors.emptyFields")),
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data) => {
    try {
      await login(data);
      const userData = await me();
      setUser(userData);
      toast.success(t("auth.welcomeBack"));
      navigate("/");
    } catch (err) {
      console.error(err);
      toast.error(t("auth.errors.invalidAuth"));
    }
  };

  return (
    <Layout>
      <div className="w-full max-w-md rounded-[36px] border border-white/50 bg-white/75 backdrop-blur-2xl p-8 shadow-[0_25px_80px_rgba(14,165,233,0.18)]">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-5">
            <div className="absolute inset-0 blur-2xl bg-cyan-300 opacity-40 rounded-full"></div>
            <div className="relative w-24 h-24 rounded-[28px] bg-gradient-to-br from-sky-500 via-cyan-400 to-teal-300 flex items-center justify-center shadow-xl border border-white/40">
              <Cat className="text-white w-12 h-12" />
            </div>
          </div>

          <h1 className="text-5xl font-black tracking-tight bg-gradient-to-r from-sky-600 to-cyan-500 bg-clip-text text-transparent">
            {t("auth.loginTitle")}
          </h1>

          <p className="text-zinc-500 mt-3 text-center leading-relaxed">
            {t("auth.welcomeBack")}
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
              type="text"
              placeholder={t("auth.usernamePlaceholder")}
              autoComplete="username"
              className={`w-full bg-white text-zinc-700 px-5 py-4 rounded-2xl outline-none border transition-all shadow-sm ${
                errors.username
                  ? "border-red-400"
                  : "border-sky-100 focus:border-sky-400 focus:ring-4 focus:ring-sky-200/60"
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
              {...register("password")}
              type="password"
              placeholder={t("auth.passwordPlaceholder")}
              autoComplete="current-password"
              className={`w-full bg-white text-zinc-700 px-5 py-4 rounded-2xl outline-none border transition-all shadow-sm ${
                errors.password
                  ? "border-red-400"
                  : "border-sky-100 focus:border-sky-400 focus:ring-4 focus:ring-sky-200/60"
              }`}
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1 ml-2">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="group relative overflow-hidden mt-3 py-4 rounded-2xl font-bold text-white bg-gradient-to-r from-sky-500 to-cyan-500 shadow-xl transition-all hover:scale-[1.02] active:scale-[0.99] disabled:opacity-70"
          >
            <span className="relative z-10">
              {isSubmitting ? "..." : t("auth.loginButton")}
            </span>
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition bg-white/10"></div>
          </button>
        </form>

        <footer className="mt-6 text-center">
          <p className="text-zinc-500 text-sm">{t("auth.noAccount")}</p>
          <Link
            to="/register"
            className="mt-2 inline-block text-sky-600 font-bold hover:text-cyan-500 transition"
          >
            {t("auth.createProfile")}
          </Link>
        </footer>
      </div>
    </Layout>
  );
}

export default LoginPage;
