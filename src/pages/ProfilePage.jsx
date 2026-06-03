import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  User,
  Camera,
  Globe,
  Mail,
  Calendar,
  MapPin,
  CheckCircle2,
  ShieldCheck,
  Edit3,
  Save,
  Cat,
} from "lucide-react";

import { updateUserAvatar, updateUser } from "../api/userApi";
import { getUserProfileById, updateUserProfile } from "../api/userProfileApi";
import { useAuth } from "../context/AuthContext";
import Layout from "../layouts/Layout";

const LANGUAGES = [
  { code: "uk", label: "Українська 🇺🇦" },
  { code: "en", label: "English 🇺🇸" },
  { code: "pt", label: "Português 🇵🇹" },
  { code: "es", label: "Español 🇪🇸" },
  { code: "de", label: "Deutsch 🇩🇪" },
  { code: "fr", label: "Français 🇫🇷" },
];

function ProfilePage() {
  const { id } = useParams();
  const { user, loadUser, t } = useAuth();
  const [profile, setProfile] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const profileSchema = z.object({
    email: z.string().email(t("profile.errors.invalidEmail")).or(z.literal("")),
    bio: z.string().max(500, t("profile.errors.tooLongBio")).optional(),
    birthDate: z.string().optional(),
    country: z.string().optional(),
    city: z.string().optional(),
    languageCode: z.string().optional(),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
  });

  useEffect(() => {
    loadProfile();
  }, [id]);

  async function loadProfile() {
    try {
      const data = await getUserProfileById(id);
      setProfile(data);
      reset({
        email: data.email || "",
        bio: data.bio || "",
        birthDate: data.birthDate || "",
        country: data.country || "",
        city: data.city || "",
        languageCode: data.user?.languageCode || "uk",
      });
    } catch (error) {
      console.error(error);
    }
  }

  const onUpdateSubmit = async (data) => {
    try {
      const { languageCode, ...profileData } = data;
      const requests = [];

      requests.push(updateUserProfile(profile.id, profileData));

      if (languageCode !== profile.user?.languageCode) {
        requests.push(
          updateUser({
            id: profile.user.id,
            languageCode: languageCode,
          }),
        );
      }

      await Promise.all(requests);
      await loadProfile();

      if (Number(user?.id) === Number(profile?.user?.id)) {
        await loadUser();
      }

      setIsEditing(false);
      toast.success(t("profile.successUpdate") || "Дані оновлено! ✨");
    } catch (error) {
      console.error(error);
      toast.error(t("profile.errorUpdate") || "Помилка при оновленні 😿");
    }
  };

  async function handleAvatarChange(e) {
    try {
      const file = e.target.files[0];
      if (!file) return;

      await updateUserAvatar(profile.user.id, file);
      await loadUser();
      await loadProfile();
      toast.success(t("profile.successAvatar") || "Аватарку змінено! 🐱");
    } catch (error) {
      console.error(error);
      toast.error(t("profile.errorAvatar") || "Не вдалося змінити фото");
    }
  }

  if (!profile) {
    return (
      <Layout>
        <div className="w-full flex items-center justify-center py-20">
          <div className="text-zinc-500 text-xl font-semibold animate-pulse">
            {t("profile.loading") || "Завантаження профілю..."}
          </div>
        </div>
      </Layout>
    );
  }

  const isOwnProfile = Number(user?.id) === Number(profile?.user?.id);
  const userRoles = profile?.user?.roles || [];

  return (
    <Layout>
      <div className="w-full max-w-6xl flex flex-col gap-5 px-4 sm:px-0">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <Link
            to="/"
            className="w-full sm:w-auto flex items-center justify-center gap-3 px-5 py-3 rounded-2xl bg-white/70 backdrop-blur-xl border border-white/50 shadow-lg hover:bg-sky-50 transition text-zinc-700 font-semibold"
          >
            <ArrowLeft size={20} />
            <span>{t("profile.backToChats") || "До чатів"}</span>
          </Link>

          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/60 border border-white/50 text-zinc-500 text-sm backdrop-blur-xl font-semibold">
            <User size={16} />
            {t("profile.header") || "Профіль користувача"}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          <div className="w-full lg:w-[360px] rounded-[36px] border border-white/50 bg-white/70 backdrop-blur-2xl shadow-xl p-6 h-fit">
            <div className="flex flex-col items-center">
              <div className="relative">
                <div className="absolute inset-0 blur-3xl bg-cyan-300 opacity-40 rounded-full"></div>
                {isOwnProfile ? (
                  <label className="relative cursor-pointer group block">
                    <div className="relative w-36 h-36 rounded-[36px] bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center text-6xl text-white shadow-2xl border border-white/50 overflow-hidden">
                      {profile?.user?.avatarUrl ? (
                        <img
                          src={`${profile.user.avatarUrl}?t=${Date.now()}`}
                          alt="avatar"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Cat
                          size={64}
                          strokeWidth={1.5}
                          className="text-white/90"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-white text-[10px] uppercase font-black backdrop-blur-sm text-center px-2">
                        <Camera size={24} className="mb-1" />
                        {t("profile.changeAvatar") || "Змінити фото"}
                      </div>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="relative w-36 h-36 rounded-[36px] bg-gradient-to-br from-sky-500 to-cyan-400 flex items-center justify-center text-6xl text-white shadow-2xl border border-white/50 overflow-hidden">
                    {profile?.user?.avatarUrl ? (
                      <img
                        src={profile.user.avatarUrl}
                        alt="avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      "🐱"
                    )}
                  </div>
                )}
                <div className="absolute bottom-2 right-2 w-6 h-6 bg-emerald-400 border-4 border-white rounded-full"></div>
              </div>

              <h1 className="mt-6 text-2xl sm:text-3xl font-black bg-gradient-to-r from-sky-600 to-cyan-500 bg-clip-text text-transparent truncate w-full text-center">
                {profile?.user?.username}
              </h1>
              <p className="text-zinc-500 mt-2 font-medium">
                {profile?.user?.phoneNumber}
              </p>

              <div className="w-full mt-6 p-4 rounded-3xl bg-white/50 border border-sky-100">
                <div className="flex items-center gap-2 mb-2">
                  <Globe size={14} className="text-zinc-400" />
                  <p className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">
                    {t("profile.languageLabel") || "Мова інтерфейсу"}
                  </p>
                </div>
                {isEditing ? (
                  <select
                    {...register("languageCode")}
                    className="w-full bg-white rounded-xl border border-sky-200 px-3 py-2 outline-none focus:border-sky-500 transition cursor-pointer text-sm"
                  >
                    {LANGUAGES.map((lang) => (
                      <option key={lang.code} value={lang.code}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="flex items-center gap-2 text-zinc-700 font-bold px-1">
                    {
                      LANGUAGES.find(
                        (l) => l.code === (profile?.user?.languageCode || "uk"),
                      )?.label
                    }
                  </div>
                )}
              </div>

              {isOwnProfile && (
                <div className="w-full flex flex-col gap-3 mt-6">
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="w-full py-4 rounded-2xl bg-zinc-900 text-white font-black uppercase text-xs tracking-widest shadow-xl hover:bg-zinc-800 transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                      <Edit3 size={14} />
                      {t("profile.editBtn") || "Редагувати"}
                    </button>
                  ) : (
                    <button
                      onClick={handleSubmit(onUpdateSubmit)}
                      className="w-full py-4 rounded-2xl bg-emerald-500 text-white font-black uppercase text-xs tracking-widest shadow-xl hover:bg-emerald-600 transition-all active:scale-95 flex items-center justify-center gap-2"
                    >
                      <Save size={14} />
                      {t("profile.saveBtn") || "Зберегти"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex-1 flex flex-col gap-6">
            <div className="rounded-[36px] border border-white/50 bg-white/70 backdrop-blur-2xl shadow-xl p-6 sm:p-8">
              <div className="mb-5">
                <h2 className="text-2xl font-black text-zinc-800 uppercase tracking-tighter">
                  {t("profile.aboutTitle") || "Про мене"}
                </h2>
                <p className="text-xs text-zinc-400 font-bold uppercase tracking-widest mt-1">
                  {t("profile.aboutSubtitle") || "Ваша особиста інформація"}
                </p>
              </div>

              <div className="bg-white/50 rounded-3xl p-5 border border-sky-50 shadow-inner">
                {isEditing ? (
                  <>
                    <textarea
                      {...register("bio")}
                      placeholder={
                        t("profile.bioPlaceholder") ||
                        "Розкажіть щось цікаве про себе..."
                      }
                      className={`w-full min-h-[120px] rounded-2xl border p-4 outline-none resize-none transition-all ${
                        errors.bio
                          ? "border-red-400"
                          : "border-sky-100 focus:border-sky-400 bg-white"
                      }`}
                    />
                    {errors.bio && (
                      <p className="text-red-500 text-[10px] font-bold uppercase mt-2 ml-2">
                        {errors.bio.message}
                      </p>
                    )}
                  </>
                ) : (
                  <p className="text-zinc-700 leading-relaxed whitespace-pre-wrap font-medium">
                    {profile?.bio ||
                      t("profile.noBio") ||
                      "Тут поки що порожньо... 🐾"}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {[
                {
                  label: t("profile.emailLabel") || "Email",
                  name: "email",
                  value: profile?.email,
                  type: "email",
                  icon: Mail,
                },
                {
                  label: t("profile.birthDateLabel") || "Дата народження",
                  name: "birthDate",
                  value: profile?.birthDate,
                  type: "date",
                  icon: Calendar,
                },
                {
                  label: t("profile.countryLabel") || "Країна",
                  name: "country",
                  value: profile?.country,
                  type: "text",
                  icon: Globe,
                },
                {
                  label: t("profile.cityLabel") || "Місто",
                  name: "city",
                  value: profile?.city,
                  type: "text",
                  icon: MapPin,
                },
              ].map((field) => (
                <div
                  key={field.name}
                  className="rounded-[32px] border border-white/50 bg-white/70 backdrop-blur-2xl shadow-lg p-6 hover:border-sky-200 transition-colors"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <field.icon size={14} className="text-zinc-400" />
                    <p className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">
                      {field.label}
                    </p>
                  </div>
                  {isEditing ? (
                    <input
                      {...register(field.name)}
                      type={field.type}
                      className="w-full rounded-xl border border-sky-100 px-4 py-2 text-sm outline-none focus:border-sky-400 bg-white"
                    />
                  ) : (
                    <h3 className="text-base sm:text-lg font-black text-zinc-800 truncate">
                      {field.value || "—"}
                    </h3>
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-[36px] border border-white/50 bg-white/70 backdrop-blur-2xl shadow-xl p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-500">
                  <CheckCircle2 size={24} />
                </div>
                <div className="text-center sm:text-left">
                  <p className="text-[10px] text-zinc-400 uppercase font-black tracking-widest">
                    {t("profile.createdAt") || "У котячій сім'ї з"}
                  </p>
                  <h3 className="text-lg font-black text-zinc-800 mt-1">
                    {profile?.createdAt
                      ? new Date(profile.createdAt).toLocaleDateString(
                          profile?.user?.languageCode || "uk",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          },
                        )
                      : "Щойно"}
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap justify-center sm:justify-end gap-2">
                {userRoles.length > 0 ? (
                  userRoles.map((role) => (
                    <div
                      key={role}
                      className={`px-4 py-2 rounded-xl font-black uppercase tracking-widest text-[10px] shadow-sm border flex items-center gap-2 ${
                        role === "ROLE_ADMIN"
                          ? "bg-red-500 text-white border-red-400"
                          : "bg-sky-500 text-white border-sky-400"
                      }`}
                    >
                      <ShieldCheck size={12} />
                      {role.replace("ROLE_", "")}
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-2 rounded-xl bg-zinc-400 text-white font-black uppercase tracking-widest text-[10px] flex items-center gap-2">
                    <User size={12} />
                    USER
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default ProfilePage;
