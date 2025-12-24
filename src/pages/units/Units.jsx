import React, { useEffect, useMemo, useState } from "react";
import "./units.css";
import axios from "axios";

const API_BASE = `${import.meta.env.VITE_BURL}`;

export default function UnitsPage() {
  const [isOpen, setIsOpen] = useState(false);

  // ✅ لغة الإدارة (تنرسل كـ Header)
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

  /* ================== GRADES ================== */
  const [grades, setGrades] = useState([]);
  const [gradesLoading, setGradesLoading] = useState(false);
  const [gradesError, setGradesError] = useState("");

  /* ================== SEMESTERS ================== */
  const [semesters, setSemesters] = useState([]);
  const [semLoading, setSemLoading] = useState(false);
  const [semError, setSemError] = useState("");

  /* ================== FORM ================== */
  const [gradeId, setGradeId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [unitNumber, setUnitNumber] = useState("");

  // ✅ صاروا حسب اللغة المختارة (بدل عربي فقط)
  const [title, setTitle] = useState("");
  const [goals, setGoals] = useState([""]);
  const unitLang = uiLang; // لغة إنشاء الوحدة نفس لغة الإدارة

  /* ================== UNITS ================== */
  const [units, setUnits] = useState([]);
  const [unitsLoading, setUnitsLoading] = useState(false);
  const [unitsError, setUnitsError] = useState("");

  /* ================== HELPERS ================== */
  // إذا الباك يرجع title/goals حسب الهيدر مباشرة، غالبًا لن تحتاج translations
  const getTranslation = (unit, lang) => unit?.translations?.find((t) => t.lang === lang);

  const unitTitle = (u) => {
    // لو الباك يرجّع عنوان مباشر حسب الهيدر
    if (u?.title) return u.title;

    const tr = getTranslation(u, uiLang);
    if (tr?.title) return tr.title;

    // fallback
    const ar = getTranslation(u, "ar")?.title;
    return ar || "";
  };

  const unitGoals = (u) => {
    // لو الباك يرجع goals مباشرة حسب الهيدر
    if (Array.isArray(u?.goals) && u.goals.length) return u.goals;

    const tr = getTranslation(u, uiLang);
    if (Array.isArray(tr?.goals) && tr.goals.length) return tr.goals;

    // fallback
    const ar = getTranslation(u, "ar")?.goals;
    return Array.isArray(ar) ? ar : [];
  };

  const semesterTitle = (s) => {
    if (s?.title) return s.title;

    const tr = s?.translations?.find((t) => t.lang === uiLang);
    if (tr?.title) return tr.title;

    const ar = s?.translations?.find((t) => t.lang === "ar")?.title;
    return ar || `Semester ${s?.semesterNumber ?? ""}`;
  };

  /* ================== ESC ================== */
  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  /* ================== FETCH GRADES (with lang header) ================== */
  useEffect(() => {
    async function fetchGrades() {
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
    }
    fetchGrades();
  }, [api]);

  /* ================== FETCH SEMESTERS (with lang header) ================== */
  useEffect(() => {
    async function fetchSemesters() {
      setSemesterId("");
      setSemesters([]);
      setUnits([]);
      setUnitsError("");
      setSemError("");

      if (!gradeId) return;

      setSemLoading(true);
      try {
        const res = await api.get(`/grades/${gradeId}/semesters`);
        const list = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
          ? res.data
          : [];
        setSemesters(list);
      } catch (e) {
        console.log(e);
        setSemError("فشل تحميل الفصول");
        setSemesters([]);
      } finally {
        setSemLoading(false);
      }
    }

    fetchSemesters();
  }, [gradeId, api]);

  /* ================== FETCH UNITS (with lang header) ================== */
  useEffect(() => {
    async function fetchUnits() {
      setUnits([]);
      setUnitsError("");

      if (!semesterId) return;

      setUnitsLoading(true);
      try {
        const res = await api.get(`/semesters/${semesterId}/units`);
        const list = Array.isArray(res?.data?.data)
          ? res.data.data
          : Array.isArray(res?.data)
          ? res.data
          : [];
        setUnits(list);
      } catch (e) {
        console.log(e);
        setUnitsError("فشل تحميل الوحدات");
        setUnits([]);
      } finally {
        setUnitsLoading(false);
      }
    }

    fetchUnits();
  }, [semesterId, api]);

  /* ================== GOALS ================== */
  const addGoal = () => setGoals((p) => [...p, ""]);
  const removeGoal = (i) =>
    setGoals((p) => (p.length === 1 ? p : p.filter((_, x) => x !== i)));
  const updateGoal = (i, v) => setGoals((p) => p.map((g, x) => (x === i ? v : g)));

  const cleanedGoals = goals.map((g) => g.trim()).filter(Boolean);

  const canSubmit =
    gradeId &&
    semesterId &&
    Number(unitNumber) > 0 &&
    title.trim() &&
    cleanedGoals.length > 0;

  /* ================== SUBMIT UNIT (lang = uiLang + header) ================== */
  async function submitUnit(e) {
    e.preventDefault();
    if (!canSubmit) return;

    const payload = {
      unitNumber: Number(unitNumber),
      title: title.trim(),
      goals: cleanedGoals,
      lang: unitLang,
    };

    try {
      await api.post(`/semesters/${semesterId}/units`, payload, {
        headers: { "Content-Type": "application/json" },
      });

      alert("تمت إضافة الوحدة ✅");
      setIsOpen(false);
      setUnitNumber("");
      setTitle("");
      setGoals([""]);

      // ✅ إعادة تحميل الوحدات بعد الإضافة
      const res = await api.get(`/semesters/${semesterId}/units`);
      const list = Array.isArray(res?.data?.data)
        ? res.data.data
        : Array.isArray(res?.data)
        ? res.data
        : [];
      setUnits(list);
    } catch (e) {
      console.log(e);
      alert("فشل إنشاء الوحدة");
    }
  }

  return (
    <div className="units-page" dir="rtl">
      <div className="units-top">
        <div>
          <h1 className="page-title">إدارة الوحدات</h1>
          <p className="page-subtitle">إضافة وتعديل الوحدات التعليمية</p>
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

          <button className="btn-primarys rounded" onClick={() => setIsOpen(true)}>
            <span className="btn-plus">+</span>
            إضافة وحدة
          </button>
        </div>
      </div>

      {/* ===== SELECTORS ===== */}
      <div className="main-card">
        <div className="field">
          <label>الصف</label>
          <select value={gradeId} onChange={(e) => setGradeId(e.target.value)} disabled={gradesLoading}>
            <option value="">{gradesLoading ? "جاري التحميل..." : "اختر الصف"}</option>
            {grades.map((g) => (
              <option key={g._id} value={g._id}>
                {g.title || g.name}
              </option>
            ))}
          </select>
          {gradesError && <div className="error-text">{gradesError}</div>}
        </div>

        <div className="field">
          <label>الفصل</label>
          <select
            value={semesterId}
            onChange={(e) => setSemesterId(e.target.value)}
            disabled={!gradeId || semLoading}
          >
            <option value="">
              {!gradeId ? "اختر الصف أولاً" : semLoading ? "جاري التحميل..." : "اختر الفصل"}
            </option>

            {semesters.map((s) => (
              <option key={s._id} value={s._id}>
                {semesterTitle(s)}
              </option>
            ))}
          </select>
          {semError && <div className="error-text">{semError}</div>}
        </div>
      </div>

      {/* ===== UNITS VIEW ===== */}
      <div className="main-card">
        {!semesterId ? (
          <div className="inner-dashed">اختر فصلاً لعرض الوحدات</div>
        ) : unitsLoading ? (
          <div className="inner-dashed">جاري تحميل الوحدات...</div>
        ) : unitsError ? (
          <div className="inner-dashed">{unitsError}</div>
        ) : units.length === 0 ? (
          <div className="inner-dashed">لا يوجد وحدات</div>
        ) : (
          <div className="units-list">
            {units.map((u) => {
              const t = unitTitle(u);
              const gs = unitGoals(u);

              return (
                <div className="unit-row" key={u._id}>
                  <div className="unit-title">
                    الوحدة {u.unitNumber}
                    {t ? ` – ${t}` : ""}
                  </div>

                  {gs?.length > 0 && (
                    <ul className="unit-goals">
                      {gs.map((g, i) => (
                        <li key={i}>{g}</li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ===== MODAL ===== */}
      {isOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(e) =>
            e.target.classList.contains("modal-overlay") && setIsOpen(false)
          }
        >
          <div className="modal-box">
            <div className="modal-header">
              <h2>إضافة وحدة</h2>
              <button className="x-btn" onClick={() => setIsOpen(false)}>
                ×
              </button>
            </div>

            <form onSubmit={submitUnit} className="modal-form">
              <input
                type="number"
                placeholder="رقم الوحدة"
                value={unitNumber}
                onChange={(e) => setUnitNumber(e.target.value)}
              />

              <input
                type="text"
                placeholder={uiLang === "ar" ? "اسم الوحدة (بالعربي)" : "Unit Title (English)"}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <div className="field-row">
                <label>{uiLang === "ar" ? "الأهداف" : "Goals"}</label>
                <button type="button" onClick={addGoal}>
                  +
                </button>
              </div>

              {goals.map((g, i) => (
                <div key={i} className="goal-item">
                  <input
                    placeholder={uiLang === "ar" ? `هدف ${i + 1}` : `Goal ${i + 1}`}
                    value={g}
                    onChange={(e) => updateGoal(i, e.target.value)}
                  />
                  <button type="button" onClick={() => removeGoal(i)}>
                    ×
                  </button>
                </div>
              ))}

              <button className="btn btn-primary" disabled={!canSubmit}>
                إضافة
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
