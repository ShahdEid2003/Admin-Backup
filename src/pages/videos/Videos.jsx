import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./videos.css";

const API_BASE = `${import.meta.env.VITE_BURL}`;

function toYoutubeEmbed(url = "") {
  try {
    const u = new URL(url);

    // youtu.be/ID
    if (u.hostname.includes("youtu.be")) {
      const id = u.pathname.replace("/", "");
      return id ? `https://www.youtube.com/embed/${id}` : url;
    }

    // youtube.com/watch?v=ID
    const id = u.searchParams.get("v");
    if (id) return `https://www.youtube.com/embed/${id}`;

    return url;
  } catch {
    return url;
  }
}

export default function Videos() {
  const [isOpen, setIsOpen] = useState(false);

  // ✅ لغة الإدارة (وتنرسل كـ Header لكل API)
  const [uiLang, setUiLang] = useState("ar"); // "ar" | "en"

  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("");

  const [semesters, setSemesters] = useState([]);
  const [units, setUnits] = useState([]);

  const [title, setTitle] = useState("");
  const [lessonNumber, setLessonNumber] = useState("");
  const [content, setContent] = useState("");
  const [lang, setLang] = useState("ar");

  const [submitting, setSubmitting] = useState(false);

  // ✅ Grades state بدل useFetch لضمان header
  const [grades, setGrades] = useState([]);
  const [gradesLoading, setGradesLoading] = useState(false);
  const [gradesErr, setGradesErr] = useState(null);

  // ✅ Videos state بدل useFetch لضمان header
  const [videos, setVideos] = useState([]);
  const [videosLoading, setVideosLoading] = useState(false);
  const [videosErr, setVideosErr] = useState(null);

  // ✅ axios instance يضيف هيدر اللغة تلقائياً
  const api = useMemo(() => {
    return axios.create({
      baseURL: API_BASE,
      headers: {
        // إذا الباك عندك يستخدم اسم مختلف للهيدر بدّله هنا
        "Accept-Language": uiLang,
      },
    });
  }, [uiLang]);

  // ===== fetch grades (axios with lang header) =====
  useEffect(() => {
    async function fetchGrades() {
      setGradesLoading(true);
      setGradesErr(null);
      try {
        const res = await api.get(`/grades`);
        const gs = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];
        setGrades(gs);
      } catch (err) {
        console.log(err);
        setGrades([]);
        setGradesErr(err);
      } finally {
        setGradesLoading(false);
      }
    }
    fetchGrades();
  }, [api]);

  // ===== fetch semesters (axios with lang header) =====
  useEffect(() => {
    async function fetchSemesters() {
      if (!selectedGrade) {
        setSemesters([]);
        setSelectedSemester("");
        setSelectedUnit("");
        setUnits([]);
        setVideos([]); // reset videos
        return;
      }

      try {
        const res = await api.get(`/grades/${selectedGrade}/semesters`);
        const sems = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];
        setSemesters(sems);
      } catch (err) {
        console.log(err);
        setSemesters([]);
      }

      setSelectedSemester("");
      setSelectedUnit("");
      setUnits([]);
      setVideos([]);
    }
    fetchSemesters();
  }, [selectedGrade, api]);

  // ===== fetch units (axios with lang header) =====
  useEffect(() => {
    async function fetchUnits() {
      if (!selectedSemester) {
        setUnits([]);
        setSelectedUnit("");
        setVideos([]);
        return;
      }

      try {
        const res = await api.get(`/semesters/${selectedSemester}/units`);
        const us = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];
        setUnits(us);
      } catch (err) {
        console.log(err);
        setUnits([]);
      }

      setSelectedUnit("");
      setVideos([]);
    }
    fetchUnits();
  }, [selectedSemester, api]);

  // ✅ fetch videos عند اختيار وحدة + عند تغيير اللغة
  useEffect(() => {
    async function fetchVideos() {
      if (!selectedUnit) {
        setVideos([]);
        return;
      }

      setVideosLoading(true);
      setVideosErr(null);
      try {
        const res = await api.get(`/units/${selectedUnit}/videos`);
        // API returns: { videos: [...] }
        const vs = Array.isArray(res.data?.videos)
          ? res.data.videos
          : Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];
        setVideos(vs);
      } catch (err) {
        console.log(err);
        setVideos([]);
        setVideosErr(err);
      } finally {
        setVideosLoading(false);
      }
    }
    fetchVideos();
  }, [selectedUnit, api]);

  // ESC close
  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const openModal = () => setIsOpen(true);
  const closeModal = () => {
    if (submitting) return;
    setIsOpen(false);
  };

  const resetForm = () => {
    setTitle("");
    setLessonNumber("");
    setContent("");
    setLang("ar");
  };

  const canSubmit = useMemo(() => {
    return (
      title.trim() &&
      content.trim() &&
      lessonNumber.trim() &&
      Number(lessonNumber) > 0 &&
      selectedGrade &&
      selectedSemester &&
      selectedUnit
    );
  }, [title, content, lessonNumber, selectedGrade, selectedSemester, selectedUnit]);

  async function submitVideo(e) {
    e.preventDefault();
    if (!canSubmit) return;

    const payload = {
      title: title.trim(),
      lessonNumber: Number(lessonNumber),
      content: content.trim(),
      lang,
    };

    try {
      setSubmitting(true);

      await api.post(`/units/${selectedUnit}/videos`, payload, {
        headers: { "Content-Type": "application/json" },
      });

      alert("تمت إضافة الفيديو بنجاح ✅");

      // إعادة تحميل الفيديوهات بعد الإضافة
      const res = await api.get(`/units/${selectedUnit}/videos`);
      const vs = Array.isArray(res.data?.videos) ? res.data.videos : [];
      setVideos(vs);

      resetForm();
      setIsOpen(false);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "فشل إضافة الفيديو";
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  }

  // عنوان الوحدة حسب اللغة (إذا موجود translations)
  const unitTitle = (u) => {
    if (u?.title) return u.title;
    const t = u?.translations?.find((x) => x.lang === uiLang);
    if (t?.title) return t.title;
    const ar = u?.translations?.find((x) => x.lang === "ar")?.title;
    return ar || `Unit ${u?.unitNumber || ""}`;
  };

  const semesterTitle = (s) => {
    if (s?.title) return s.title;
    const t = s?.translations?.find((x) => x.lang === uiLang);
    if (t?.title) return t.title;
    const ar = s?.translations?.find((x) => x.lang === "ar")?.title;
    return ar || `Semester ${s?.semesterNumber ?? ""}`;
  };

  return (
    <div className="vd-page" dir="rtl">
      {/* Header */}
      <div className="vd-topbar">
        <div className="vd-headings">
          <h1 className="page-title">إدارة الفيديوهات</h1>
          <p className="page-subtitle">إضافة وعرض فيديوهات الوحدات الدراسية</p>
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
            <span className="btn-plus">+</span> إضافة فيديو
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="main-card">
        <div className="filters">
          <div className="field">
            <label>الصف</label>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              disabled={gradesLoading || submitting}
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
            {!!gradesErr && (
              <div className="error-text">{gradesErr?.message || String(gradesErr)}</div>
            )}
          </div>

          <div className="field">
            <label>الفصل</label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              disabled={!selectedGrade || submitting}
            >
              <option value="">
                {!selectedGrade ? "اختر الصف أولاً" : "اختر الفصل"}
              </option>
              {semesters.map((s) => (
                <option key={s._id} value={s._id}>
                  {semesterTitle(s)}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>الوحدة</label>
            <select
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              disabled={!selectedSemester || submitting}
            >
              <option value="">
                {!selectedSemester ? "اختر الفصل أولاً" : "اختر الوحدة"}
              </option>
              {units.map((u) => (
                <option key={u._id} value={u._id}>
                  {unitTitle(u)}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="hint-box">
          اختر وحدة لعرض الفيديوهات. لإضافة فيديو جديد اضغط زر “إضافة فيديو”.
        </div>
      </div>

      {/* Videos List */}
      <div className="main-card">
        <div className="card-head">
          <h2 className="card-title">فيديوهات الوحدة</h2>
          <span className="card-sub">
            {selectedUnit ? `عدد الفيديوهات: ${videos.length}` : "اختر وحدة لعرض الفيديوهات"}
          </span>
        </div>

        {!selectedUnit && <div className="empty-state">اختر وحدة بالأعلى لعرض الفيديوهات 👆</div>}

        {selectedUnit && videosLoading && <div className="loading">جاري تحميل الفيديوهات...</div>}

        {selectedUnit && videosErr && (
          <div className="error-box">{videosErr?.message || String(videosErr)}</div>
        )}

        {selectedUnit && !videosLoading && !videosErr && videos.length === 0 && (
          <div className="empty-state">لا يوجد فيديوهات لهذه الوحدة.</div>
        )}

        {selectedUnit && !videosLoading && !videosErr && videos.length > 0 && (
          <div className="vd-grid">
            {videos
              .slice()
              .sort((a, b) => (a.lessonNumber ?? 0) - (b.lessonNumber ?? 0))
              .map((v) => (
                <div className="vd-card" key={v._id}>
                  <div className="vd-card-top">
                    <span className="vd-badge">درس {v.lessonNumber}</span>
                    <span className="vd-tag muted">{v.lang || "-"}</span>
                  </div>

                  <div className="vd-title">{v.title}</div>

                  <a className="vd-link" href={v.content} target="_blank" rel="noreferrer">
                    مشاهدة على YouTube
                  </a>

                  <div className="vd-embed">
                    <iframe
                      src={toYoutubeEmbed(v.content)}
                      title={v.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {isOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => e.target.classList.contains("modal-overlay") && closeModal()}
        >
          <div className="modal-box" role="dialog" aria-modal="true" dir="rtl">
            <div className="modal-header">
              <h2>إضافة فيديو جديد</h2>
              <button className="x-btn" onClick={closeModal} aria-label="close">
                ×
              </button>
            </div>

            <form className="modal-form" onSubmit={submitVideo}>
              <div className="row-2">
                <div className="field">
                  <label>عنوان الفيديو</label>
                  <input
                    type="text"
                    placeholder="مثال: Number 1"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={submitting}
                  />
                </div>

                <div className="field">
                  <label>رقم الدرس</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="مثال: 1"
                    value={lessonNumber}
                    onChange={(e) => setLessonNumber(e.target.value)}
                    disabled={submitting}
                  />
                </div>
              </div>

              <div className="field">
                <label>رابط الفيديو (YouTube)</label>
                <input
                  type="text"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  disabled={submitting}
                />
              </div>

              <div className="row-2">
                <div className="field">
                  <label>لغة الفيديو (محتوى الفيديو)</label>
                  <select
                    value={lang}
                    onChange={(e) => setLang(e.target.value)}
                    disabled={submitting}
                  >
                    <option value="ar">ar</option>
                    <option value="en">en</option>
                  </select>
                </div>

                <div className="note">* اختر الصف/الفصل/الوحدة من الأعلى قبل الإضافة.</div>
              </div>

              <div className="modal-actions">
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={!canSubmit || submitting}
                >
                  {submitting ? "جارٍ الإضافة..." : "إضافة"}
                </button>

                <button
                  className="btn btn-outline"
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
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
