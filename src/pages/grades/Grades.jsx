import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./grades.css";

const API_BASE = `${import.meta.env.VITE_BURL}`;

export default function Grades() {
  const [isOpen, setIsOpen] = useState(false);

  // ✅ لغة الإدارة (تنرسل كـ Header لكل API)
  const [uiLang, setUiLang] = useState("ar"); // "ar" | "en"

  // ✅ axios instance مع هيدر اللغة
  const api = useMemo(() => {
    return axios.create({
      baseURL: API_BASE,
      headers: {
        // إذا الباك عندك يستخدم اسم هيدر مختلف مثل: lang -> بدّلها
        "Accept-Language": uiLang,
      },
    });
  }, [uiLang]);

  // ===== fetch grades (axios بدل useFetch) =====
  const [grades, setGrades] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchGrades() {
    setIsLoading(true);
    setError(null);
    try {
      const res = await api.get(`/grades`);
      const list = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
        ? res.data
        : [];
      setGrades(list);
    } catch (e) {
      console.log(e);
      setGrades([]);
      setError(e);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    fetchGrades();
  }, [api]);

  // esc close
  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  // form state
  const [title, setTitle] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [lang, setLang] = useState("ar"); // لغة إنشاء الصف (محتوى)

  const resetForm = () => {
    setTitle("");
    setGradeLevel("");
    setLang("ar");
  };

  const canSubmit =
    title.trim() && String(gradeLevel).trim() && Number(gradeLevel) > 0;

  async function submitGrade(e) {
    e.preventDefault();
    if (!canSubmit) return;

    const payload = {
      title: title.trim(),
      gradeLevel: Number(gradeLevel),
      lang, // لغة المحتوى
    };

    try {
      await api.post(`/grades`, payload, {
        headers: { "Content-Type": "application/json" },
      });

      alert("تمت إضافة الصف بنجاح ✅");
      closeModal();
      resetForm();

      // ✅ إعادة تحميل الصفوف بعد الإضافة
      fetchGrades();
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || "فشل إضافة الصف";
      alert(msg);
    }
  }

  return (
    <div className="grades-page" dir="rtl">
      {/* TOP BAR */}
      <div className="grades-top">
        <div className="grades-headings">
          <h1 className="page-title">إدارة الصفوف</h1>
          <p className="page-subtitle">إضافة وتحديث الصفوف الدراسية</p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {/* ✅ سويتش اللغة (يغيّر الهيدر لكل API) */}
          <select
            value={uiLang}
            onChange={(e) => setUiLang(e.target.value)}
            className="lang-switch"
            title="Language"
          >
            <option value="ar">AR</option>
            <option value="en">EN</option>
          </select>

          <button className="btn-primarys" onClick={openModal}>
            <span className="btn-plus">+</span>
            إضافة صف
          </button>
        </div>
      </div>

      {/* CONTENT */}
      <div className="main-card">
        {isLoading ? (
          <div className="inner-dashed">
            <span>جاري تحميل الصفوف...</span>
          </div>
        ) : grades.length === 0 ? (
          <div className="inner-dashed">
            <span>لا توجد صفوف حتى الآن</span>
          </div>
        ) : (
          <div className="grades-grid">
            {grades.map((g) => (
              <div className="grade-card" key={g._id}>
                <h3>{g.title}</h3>
                <p>المستوى: {g.gradeLevel}</p>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="error-text">
            {error?.message || "حدث خطأ أثناء جلب الصفوف"}
          </div>
        )}
      </div>

      {/* MODAL */}
      {isOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target.classList.contains("modal-overlay")) closeModal();
          }}
        >
          <div className="modal-box" role="dialog" aria-modal="true" dir="rtl">
            <div className="modal-header">
              <h2>إضافة صف جديد</h2>
              <button className="x-btn" onClick={closeModal}>
                ×
              </button>
            </div>

            <form className="modal-form" onSubmit={submitGrade}>
              <div className="field">
                <label>اسم الصف</label>
                <input
                  type="text"
                  placeholder="مثال: الصف الأول"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="field">
                <label>المستوى</label>
                <input
                  type="number"
                  min="1"
                  placeholder="مثال: 1"
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(e.target.value)}
                />
              </div>

              <div className="field">
                <label>لغة الصف (محتوى)</label>
                <select value={lang} onChange={(e) => setLang(e.target.value)}>
                  <option value="ar">ar</option>
                  <option value="en">en</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={!canSubmit}
                >
                  إضافة
                </button>
                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={closeModal}
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
