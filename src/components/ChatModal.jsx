import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { z } from "zod";
import { createChat, updateChat } from "../api/chatApi";
import { useAuth } from "../context/AuthContext";
import {
  X,
  Camera,
  Globe,
  Lock,
  FileText,
  PlusCircle,
  CheckCircle,
  Loader2,
} from "lucide-react";
import toast from "react-hot-toast";

const chatSchema = z.object({
  name: z.string().min(3).max(50),
  description: z.string().max(300).optional(),
  visibilityType: z.enum(["PUBLIC", "PRIVATE"]),
  languageCode: z.string(),
});

function ChatModal({ onClose, onChatSaved, initialData = null }) {
  const { user, t } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const isEditMode = !!initialData;

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    visibilityType: "PUBLIC",
    languageCode: "uk",
  });

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(
    initialData?.avatarUrl || "",
  );
  const avatarInputRef = useRef(null);

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || "",
        description: initialData.description || "",
        visibilityType: initialData.visibilityType || "PUBLIC",
        languageCode: initialData.languageCode || "uk",
      });
      setAvatarPreview(initialData.avatarUrl || "");
    }
  }, [initialData]);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    toast.dismiss();

    const validation = chatSchema.safeParse(formData);
    if (!validation.success) {
      const formattedErrors = validation.error.format();
      setErrors(formattedErrors);
      toast.error(t("chatModal.errors.nameTooShort"));
      return;
    }

    setLoading(true);
    const chatDto = { ...formData, ownerId: user?.id };
    if (isEditMode) chatDto.id = initialData.id;

    try {
      let savedChat;
      if (isEditMode) {
        savedChat = await updateChat(chatDto, avatarFile);
        toast.success(t("chatWindow.alerts.success"));
      } else {
        savedChat = await createChat(chatDto, avatarFile);
        toast.success(t("chatWindow.alerts.success"));
      }

      if (typeof onChatSaved === "function") {
        onChatSaved(savedChat);
      }
      setTimeout(() => {
        onClose();
      }, 600);
    } catch (error) {
      console.error(error);
      toast.error(
        isEditMode
          ? t("chatModal.errors.update")
          : t("chatModal.errors.create"),
      );
    } finally {
      setLoading(false);
    }
  };

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-zinc-950/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full sm:max-w-4xl md:max-w-5xl h-[95vh] sm:h-auto max-h-[95vh] sm:max-h-[85vh] bg-white rounded-t-[40px] sm:rounded-[48px] shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-10 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-300 border-t sm:border border-white/20">
        <div className="w-12 h-1.5 bg-zinc-200 rounded-full mx-auto mt-3 sm:hidden shrink-0" />

        <div className="px-6 sm:px-10 py-4 sm:py-8 border-b border-zinc-50 flex justify-between items-center bg-white sticky top-0 z-10 shrink-0">
          <div>
            <h2 className="text-xl sm:text-4xl font-black bg-gradient-to-r from-sky-600 to-cyan-500 bg-clip-text text-transparent uppercase tracking-tight">
              {isEditMode
                ? t("chatModal.editTitle")
                : t("chatModal.createTitle")}
            </h2>
            <p className="text-zinc-400 font-bold text-[10px] sm:text-xs uppercase tracking-widest mt-0.5 sm:mt-1 ml-0.5">
              {isEditMode ? t("chatModal.editSub") : t("chatModal.createSub")}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 sm:w-14 sm:h-14 flex items-center justify-center rounded-xl sm:rounded-2xl bg-zinc-50 text-zinc-400 hover:bg-rose-50 hover:text-rose-500 transition-all shadow-sm active:scale-90"
          >
            <X size={20} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-12 custom-scrollbar min-h-0 pb-12 sm:pb-10"
        >
          <div className="space-y-6 sm:space-y-8 flex flex-col items-center">
            <section className="w-full flex flex-col items-center">
              <label className="block text-[10px] sm:text-xs font-black text-zinc-400 uppercase tracking-widest mb-3 self-start ml-2">
                {t("chatModal.avatarLabel")}
              </label>

              <div
                onClick={() => avatarInputRef.current.click()}
                className="group relative w-36 h-36 sm:w-56 sm:h-56 rounded-[32px] sm:rounded-[40px] bg-sky-50/50 border-4 border-dashed border-sky-100 flex items-center justify-center cursor-pointer overflow-hidden hover:border-sky-400 hover:bg-sky-50 transition-all shadow-inner"
              >
                {avatarPreview ? (
                  <img
                    src={avatarPreview}
                    alt="Preview"
                    className="w-full h-full object-cover transition group-hover:scale-110"
                  />
                ) : (
                  <Camera
                    size={36}
                    className="text-sky-300 group-hover:scale-110 transition-transform"
                  />
                )}
                <div className="absolute inset-0 bg-zinc-900/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity p-4">
                  <span className="text-white font-black text-[10px] sm:text-xs tracking-widest uppercase bg-zinc-900/20 px-3 py-2 rounded-full backdrop-blur-sm text-center">
                    {t("chatModal.changeAvatar")}
                  </span>
                </div>
              </div>
              <input
                type="file"
                ref={avatarInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </section>

            <section className="w-full">
              <label className="block text-[10px] sm:text-xs font-black text-zinc-400 uppercase tracking-widest mb-3 ml-2 flex items-center gap-2">
                <Globe size={14} className="text-zinc-400" />
                {t("chatModal.visibilityLabel")}
              </label>
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {["PUBLIC", "PRIVATE"].map((type) => {
                  const isSelected = formData.visibilityType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() =>
                        setFormData({ ...formData, visibilityType: type })
                      }
                      className={`p-4 sm:p-6 rounded-[24px] sm:rounded-[28px] border-2 transition-all flex flex-col gap-1 items-start text-left ${
                        isSelected
                          ? "border-sky-500 bg-sky-50/50 shadow-md ring-4 ring-sky-500/10"
                          : "border-zinc-100 bg-zinc-50/50 hover:bg-zinc-50"
                      }`}
                    >
                      <div
                        className={`mb-1 p-2 rounded-xl transition-colors ${
                          isSelected
                            ? "text-sky-600 bg-white shadow-sm"
                            : "text-zinc-400 bg-white"
                        }`}
                      >
                        {type === "PUBLIC" ? (
                          <Globe size={18} />
                        ) : (
                          <Lock size={18} />
                        )}
                      </div>
                      <span
                        className={`font-black text-[10px] sm:text-xs uppercase tracking-wider ${
                          isSelected ? "text-sky-600" : "text-zinc-500"
                        }`}
                      >
                        {type === "PUBLIC"
                          ? t("chatModal.public")
                          : t("chatModal.private")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* ПРАВА КОЛОНКА: Текстові поля та кнопка сабміту */}
          <div className="space-y-6 sm:space-y-8 flex flex-col justify-between">
            <div className="space-y-6 sm:space-y-8">
              {/* Назва чату */}
              <section className="group">
                <label className="block text-[10px] sm:text-xs font-black text-zinc-400 uppercase tracking-widest mb-2 ml-2 group-focus-within:text-sky-500 transition-colors">
                  {t("chatModal.nameLabel")}
                </label>
                <input
                  type="text"
                  className={`w-full bg-zinc-50 border-2 rounded-[20px] sm:rounded-[24px] px-5 sm:px-7 py-4 sm:py-5 outline-none transition-all text-base sm:text-xl font-bold placeholder:text-zinc-300 ${
                    errors.name
                      ? "border-rose-400 bg-rose-50/50 focus:bg-rose-50"
                      : "border-transparent focus:border-sky-400 focus:bg-white"
                  }`}
                  placeholder={t("chatModal.namePlaceholder")}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                />
                {errors.name && (
                  <p className="text-rose-500 text-[10px] font-black uppercase mt-2 ml-4 tracking-wide animate-pulse">
                    {t("chatModal.errors.nameTooShort")}
                  </p>
                )}
              </section>

              <section className="group">
                <label className="block text-[10px] sm:text-xs font-black text-zinc-400 uppercase tracking-widest mb-2 ml-2 group-focus-within:text-sky-500 transition-colors flex items-center gap-2">
                  <FileText size={14} />
                  {t("chatModal.descLabel")}
                </label>
                <textarea
                  className="w-full bg-zinc-50 border-2 border-transparent focus:border-sky-400 focus:bg-white rounded-[20px] sm:rounded-[24px] px-5 sm:px-7 py-4 sm:py-5 outline-none transition-all resize-none h-28 sm:h-44 text-sm sm:text-lg placeholder:text-zinc-300 custom-scrollbar"
                  placeholder={t("chatModal.descPlaceholder")}
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                />
              </section>
            </div>

            <div className="mb-safe pt-4 md:pt-0">
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-zinc-900 text-white font-black py-4 sm:py-5 rounded-[20px] sm:rounded-[28px] shadow-xl hover:bg-sky-500 active:scale-95 transition-all disabled:opacity-50 text-sm sm:text-lg uppercase tracking-widest flex items-center justify-center gap-3"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>{t("chatModal.saving")}</span>
                  </>
                ) : (
                  <>
                    {isEditMode ? (
                      <CheckCircle size={18} />
                    ) : (
                      <PlusCircle size={18} />
                    )}
                    <span>
                      {isEditMode
                        ? t("chatModal.updateBtn")
                        : t("chatModal.createBtn")}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.getElementById("modal-root"));
}

export default ChatModal;
