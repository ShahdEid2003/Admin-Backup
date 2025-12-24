import React, { useEffect, useMemo, useState } from "react";
import "./semesters.css";
import axios from "axios";

const API_BASE = `${import.meta.env.VITE_BURL}`;

export default function SemestersPage() {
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

  // ====== grades (axios بدل useFetch) ======
  const [grades, setGrades] = useState([]);
  const [gradesLoading, setGradesLoading] = useState(false);
  const [gradesError, setGradesError] = useState("");

  const fetchGrades = async () => {
    setGradesLoading(true);
    setGradesError("");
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
      setGradesError("فشل تحميل الصفوف");
    } finally {
      setGradesLoading(false);
    }
  };

  useEffect(() => {
    fetchGrades();
  }, [api]);

  // ====== fetch semesters for selected grade ======
  const [selectedGradeId, setSelectedGradeId] = useState("");

  const [semesters, setSemesters] = useState([]);
  const [semLoading, setSemLoading] = useState(false);
  const [semError, setSemError] = useState("");

  const fetchSemesters = async (gid) => {
    if (!gid) {
      setSemesters([]);
      return;
    }

    setSemLoading(true);
    setSemError("");
    try {
      const res = await api.get(`/grades/${gid}/semesters`);
      const list = Array.isArray(res.data?.data)
        ? res.data.data
        : Array.isArray(res.data)
        ? res.data
        : [];
      setSemesters(list);
    } catch (e) {
      console.log(e);
      setSemesters([]);
      setSemError("فشل تحميل الفصول");
    } finally {
      setSemLoading(false);
    }
  };

  useEffect(() => {
    fetchSemesters(selectedGradeId);
  }, [selectedGradeId, api]);

  // ====== Form ======
  const [gradeId, setGradeId] = useState("");
  const [semesterNumber, setSemesterNumber] = useState("");
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");

  // لغة محتوى الفصل (مش نفس uiLang بالضرورة)
  const [lang, setLang] = useState("en");

  // ESC close
  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openModal = () => setIsOpen(true);
  const closeModal = () => setIsOpen(false);

  const resetForm = () => {
    setGradeId("");
    setSemesterNumber("");
    setTitle("");
    setDesc("");
    setLang("en");
  };

  const canSubmit =
    gradeId.trim() &&
    String(semesterNumber).trim() &&
    Number(semesterNumber) > 0 &&
    title.trim();

  async function submitSemester(e) {
    e.preventDefault();
    if (!canSubmit) return;

    const payload = {
      semesterNumber: Number(semesterNumber),
      title: title.trim(),
      gradeId: gradeId.trim(),
      lang,
      ...(desc.trim() ? { desc: desc.trim() } : {}),
    };

    try {
      await api.post(`/semesters`, payload, {
        headers: { "Content-Type": "application/json" },
      });

      alert("تمت إضافة الفصل ✅");
      closeModal();
      resetForm();

      // ✅ خلي نفس الصف ظاهر بعد الإضافة + إعادة تحميل فصوله
      setSelectedGradeId(gradeId);
      fetchSemesters(gradeId);
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        (typeof e?.response?.data === "string" ? e.response.data : "") ||
        e?.message ||
        "فشل إنشاء الفصل";
      alert(msg);
    }
  }

  return (
    <div className="sem-page" dir="rtl">
      <div className="sem-top">
        <div className="sem-headings">
          <h1 className="page-title">إدارة الفصول</h1>
          <p className="page-subtitle">إضافة وإدارة الفصول الدراسية</p>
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

          <button className="btn-primarys rounded" onClick={openModal}>
            <span className="btn-plus">+</span>
            إضافة فصل
          </button>
        </div>
      </div>

      {/* ====== عرض الفصول حسب الصف المختار ====== */}
      <div className="main-card">
        <div className="field">
          <label>اختر الصف لعرض فصوله</label>
          <select
            value={selectedGradeId}
            onChange={(e) => setSelectedGradeId(e.target.value)}
            disabled={gradesLoading}
          >
            <option value="">
              {gradesLoading ? "جاري تحميل الصفوف..." : "اختر الصف"}
            </option>

            {grades.map((g) => (
              <option key={g._id} value={g._id}>
                {g.title || g.name}
              </option>
            ))}
          </select>

          {gradesError && <div className="error-text">{gradesError}</div>}
        </div>

        <div style={{ marginTop: 14 }}>
          {!selectedGradeId ? (
            <div className="inner-dashed">
              <span>اختر صفاً لعرض الفصول الخاصة به</span>
            </div>
          ) : semLoading ? (
            <div className="inner-dashed">
              <span>جاري تحميل الفصول...</span>
            </div>
          ) : semError ? (
            <div className="inner-dashed">
              <span>{semError}</span>
            </div>
          ) : semesters.length === 0 ? (
            <div className="inner-dashed">
              <span>لا يوجد فصول لهذا الصف</span>
            </div>
          ) : (
            <div className="semesters-list">
              {semesters.map((s) => (
                <div className="semester-row" key={s._id}>
                  <div className="semester-title">
                    {s.title || `الفصل ${s.semesterNumber || ""}`}
                  </div>
                  <div className="semester-meta">
                    رقم: {s.semesterNumber ?? "-"} — اللغة: {s.lang ?? "-"}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* MODAL */}
      {isOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target.classList.contains("modal-overlay")) closeModal();
          }}
        >
          <div className="modal-box" role="dialog" aria-modal="true">
            <div className="modal-header">
              <h2>إضافة فصل جديد</h2>
              <button className="x-btn" onClick={closeModal} aria-label="close">
                ×
              </button>
            </div>

            <form className="modal-form" onSubmit={submitSemester}>
              <div className="field">
                <label>الصف</label>
                <select
                  value={gradeId}
                  onChange={(e) => setGradeId(e.target.value)}
                  disabled={gradesLoading}
                >
                  <option value="">
                    {gradesLoading ? "جاري تحميل الصفوف..." : "اختر الصف"}
                  </option>

                  {grades.map((g) => (
                    <option key={g._id} value={g._id}>
                      {g.title || g.name}
                    </option>
                  ))}
                </select>

                {gradesError && <div className="error-text">{gradesError}</div>}
              </div>

              <div className="field">
                <label>رقم الفصل</label>
                <input
                  type="number"
                  min="1"
                  placeholder="مثال: 1"
                  value={semesterNumber}
                  onChange={(e) => setSemesterNumber(e.target.value)}
                />
              </div>

              <div className="field">
                <label>اسم الفصل</label>
                <input
                  type="text"
                  placeholder="مثال: الفصل الأول"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="field">
                <label>الوصف</label>
                <input
                  type="text"
                  placeholder="اختياري"
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                />
              </div>

              <div className="field">
                <label>اللغة</label>
                <select value={lang} onChange={(e) => setLang(e.target.value)}>
                  <option value="en">en</option>
                  <option value="ar">ar</option>
                </select>
              </div>

              <div className="modal-actions">
                <button className="btn btn-primary" type="submit" disabled={!canSubmit}>
                  إضافة
                </button>
                <button className="btn btn-outline" type="button" onClick={closeModal}>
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
