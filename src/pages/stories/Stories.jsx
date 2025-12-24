import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import useFetch from "../../assets/hook/useFetch";
import "./stories.css";

const API_BASE = `${import.meta.env.VITE_BURL}`;

export default function Stories() {
  const [isOpen, setIsOpen] = useState(false);
  const [addingPages, setAddingPages] = useState(false);
  const [currentStoryId, setCurrentStoryId] = useState(null);

  // ✅ لغة واجهة الإدارة (وتنرسل كـ Header)
  const [uiLang, setUiLang] = useState("ar"); // "ar" | "en"

  // اختيار الصف، الفصل، الوحدة
  const [selectedGrade, setSelectedGrade] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [selectedUnit, setSelectedUnit] = useState("");

  const [semesters, setSemesters] = useState([]);
  const [units, setUnits] = useState([]);
  const [stories, setStories] = useState([]);
  const [loadingStories, setLoadingStories] = useState(false);

  // فورم Story
  const [storyTitle, setStoryTitle] = useState("");
  const [storyNumber, setStoryNumber] = useState("");
  const [storyDesc, setStoryDesc] = useState("");
  const [storyLang, setStoryLang] = useState("ar");
  const [storyImage, setStoryImage] = useState(null);

  // فورم Page
  const [pageNumber, setPageNumber] = useState("");
  const [pageText, setPageText] = useState("");
  const [pageLang, setPageLang] = useState("ar");
  const [pageImage, setPageImage] = useState(null);

  // بحث بسيط داخل القصص
  const [q, setQ] = useState("");

  // ✅ axios instance يضيف الهيدر لكل الطلبات
  const api = useMemo(() => {
    const instance = axios.create({
      baseURL: API_BASE,
      headers: {
        // بدّلها إذا الباك عندك يستخدم اسم مختلف مثل: "lang"
        "Accept-Language": uiLang,
      },
    });
    return instance;
  }, [uiLang]);

  // ✅ جلب الصفوف (مع Header اللغة)
  // ملاحظة: useFetch غالباً ما بدعم headers، فخلّيناه هنا axios مباشر حتى نضمن الهيدر.
  const [grades, setGrades] = useState([]);
  const [loadingGrades, setLoadingGrades] = useState(false);

  useEffect(() => {
    async function fetchGrades() {
      setLoadingGrades(true);
      try {
        const res = await api.get(`/grades`);
        const gs = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];
        setGrades(gs);
      } catch (e) {
        console.log(e);
        setGrades([]);
      } finally {
        setLoadingGrades(false);
      }
    }
    fetchGrades();
  }, [api]);

  // جلب الفصول عند اختيار الصف + عند تغيير اللغة
  useEffect(() => {
    async function fetchSemesters() {
      if (!selectedGrade) {
        setSemesters([]);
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
      setStories([]);
    }

    fetchSemesters();
    // ✅ مهم: uiLang ضمن api فعند تغيير اللغة يعيد تحميل الفصول
  }, [selectedGrade, api]);

  // جلب الوحدات عند اختيار الفصل + عند تغيير اللغة
  useEffect(() => {
    async function fetchUnits() {
      if (!selectedSemester) {
        setUnits([]);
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
      setStories([]);
    }

    fetchUnits();
  }, [selectedSemester, api]);

  // ✅ جلب القصص عند اختيار الوحدة + عند تغيير اللغة
  useEffect(() => {
    async function fetchStories() {
      if (!selectedUnit) {
        setStories([]);
        return;
      }

      setLoadingStories(true);
      try {
        const res = await api.get(`/units/${selectedUnit}/stories`);

        const sts = Array.isArray(res.data?.stories)
          ? res.data.stories
          : Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];

        setStories(sts);
      } catch (err) {
        console.log(err);
        setStories([]);
      } finally {
        setLoadingStories(false);
      }
    }

    fetchStories();
  }, [selectedUnit, api]);

  const openModal = () => setIsOpen(true);
  const closeModal = () => {
    setIsOpen(false);
    setAddingPages(false);
    resetStoryForm();
    resetPageForm();
  };

  const resetStoryForm = () => {
    setStoryTitle("");
    setStoryNumber("");
    setStoryDesc("");
    setStoryLang("ar");
    setStoryImage(null);
  };

  const resetPageForm = () => {
    setPageNumber("");
    setPageText("");
    setPageLang("ar");
    setPageImage(null);
  };

  const canSubmitStory =
    storyTitle.trim() &&
    storyNumber.trim() &&
    selectedGrade &&
    selectedSemester &&
    selectedUnit;

  const canSubmitPage = pageNumber.trim() && pageText.trim() && currentStoryId;

  const filteredStories = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return stories;
    return stories.filter((s) => {
      const t = (s.title || "").toLowerCase();
      const d = (s.description || "").toLowerCase();
      return t.includes(term) || d.includes(term);
    });
  }, [stories, q]);

  // ✅ إضافة Story (مع Header اللغة تلقائيًا عبر api)
  const submitStory = async (e) => {
    e.preventDefault();
    if (!canSubmitStory) return;

    try {
      const formData = new FormData();
      formData.append("title", storyTitle.trim());
      formData.append("storyNumber", Number(storyNumber));
      formData.append("description", storyDesc.trim());
      formData.append("lang", storyLang);
      if (storyImage instanceof File) formData.append("image", storyImage);

      const res = await api.post(`/units/${selectedUnit}/stories`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("تمت إضافة القصة بنجاح ✅");

      const storyId = res.data?.id || res.data?._id || res.data?.story?._id;
      setCurrentStoryId(storyId);
      setAddingPages(true);
      resetStoryForm();

      // إعادة تحميل القصص
      const storiesRes = await api.get(`/units/${selectedUnit}/stories`);
      const sts = Array.isArray(storiesRes.data?.stories)
        ? storiesRes.data.stories
        : Array.isArray(storiesRes.data?.data)
        ? storiesRes.data.data
        : Array.isArray(storiesRes.data)
        ? storiesRes.data
        : [];
      setStories(sts);
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "فشل إضافة القصة");
    }
  };

  // ✅ إضافة Page (مع Header اللغة تلقائيًا عبر api)
  const submitPage = async (e) => {
    e.preventDefault();
    if (!canSubmitPage) return;

    try {
      const formData = new FormData();
      formData.append("pageNumber", Number(pageNumber));
      formData.append("text", pageText.trim());
      formData.append("lang", pageLang);
      if (pageImage instanceof File) formData.append("image", pageImage);

      await api.post(
        `/units/${selectedUnit}/stories/${currentStoryId}/pages`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert("تمت إضافة الصفحة بنجاح ✅");
      resetPageForm();
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message || "فشل إضافة الصفحة");
    }
  };

  // ✅ عنوان الوحدة حسب اللغة (إذا موجود translations)
  const unitTitle = (u) => {
    // إذا الباك يرجع عنوان جاهز حسب الهيدر، يكفي: u.title
    if (u?.title) return u.title;

    const t = u?.translations?.find((x) => x.lang === uiLang);
    if (t?.title) return t.title;

    // fallback
    const ar = u?.translations?.find((x) => x.lang === "ar")?.title;
    return ar || `Unit ${u?.unitNumber || ""}`;
  };

  return (
    <div className="stories-page" dir="rtl">
      {/* Header */}
      <div className="stories-top">
        <div className="stories-headings">
          <h1 className="page-title">إدارة القصص</h1>
          <p className="page-subtitle">
            اختر الصف والفصل والوحدة ثم أضف القصص وصفحاتها
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {/* ✅ اختيار لغة الإدارة (تغيّر الهيدر لكل الـ API) */}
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
            <span className="btn-plus">+</span> إضافة قصة
          </button>
        </div>
      </div>

      {/* Filters Card */}
      <div className="panel-card">
        <div className="panel-grid">
          <div className="field">
            <label>الصف</label>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              disabled={loadingGrades}
            >
              <option value="">{loadingGrades ? "جاري التحميل..." : "اختر الصف"}</option>
              {grades.map((g) => (
                <option key={g._id} value={g._id}>
                  {g.title || g.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>الفصل</label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              disabled={!selectedGrade}
            >
              <option value="">اختر الفصل</option>
              {semesters.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.title || s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>الوحدة</label>
            <select
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              disabled={!selectedSemester}
            >
              <option value="">اختر الوحدة</option>
              {units.map((u) => (
                <option key={u._id} value={u._id}>
                  {unitTitle(u)}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>بحث داخل القصص</label>
            <input
              type="text"
              placeholder="اكتب عنوان أو وصف..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              disabled={!selectedUnit}
            />
          </div>
        </div>
      </div>

      {/* Stories Grid */}
      <div className="main-card">
        {!selectedUnit ? (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <h3>ابدأ باختيار الوحدة</h3>
            <p>اختر الصف ثم الفصل ثم الوحدة لعرض القصص.</p>
          </div>
        ) : loadingStories ? (
          <div className="empty-state">
            <div className="spinner" />
            <p>جاري تحميل القصص...</p>
          </div>
        ) : filteredStories.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✨</div>
            <h3>لا توجد قصص بعد</h3>
            <p>اضغط على زر إضافة قصة لإنشاء قصة جديدة.</p>
          </div>
        ) : (
          <div className="stories-grid">
            {filteredStories.map((s) => (
              <div className="story-card" key={s._id}>
                <div className="story-media">
                  {s.image?.secure_url ? (
                    <img src={s.image.secure_url} alt={s.title} />
                  ) : (
                    <div className="story-placeholder">بدون صورة</div>
                  )}
                  <div className="story-badge">ID: {String(s._id).slice(-6)}</div>
                </div>

                <div className="story-body">
                  <h3 className="story-title">{s.title}</h3>
                  <p className="story-desc">{s.description}</p>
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
          onMouseDown={(e) =>
            e.target.classList.contains("modal-overlay") && closeModal()
          }
        >
          <div className="modal-box" role="dialog" aria-modal="true" dir="rtl">
            <div className="modal-header">
              <h2>{addingPages ? "إضافة صفحات القصة" : "إضافة قصة جديدة"}</h2>
              <button className="x-btn" onClick={closeModal}>
                ×
              </button>
            </div>

            {!addingPages ? (
              <form className="modal-form" onSubmit={submitStory}>
                <div className="field">
                  <label>الصف</label>
                  <select
                    value={selectedGrade}
                    onChange={(e) => setSelectedGrade(e.target.value)}
                  >
                    <option value="">اختر الصف</option>
                    {grades.map((g) => (
                      <option key={g._id} value={g._id}>
                        {g.title || g.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>الفصل</label>
                  <select
                    value={selectedSemester}
                    onChange={(e) => setSelectedSemester(e.target.value)}
                    disabled={!selectedGrade}
                  >
                    <option value="">اختر الفصل</option>
                    {semesters.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.title || s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>الوحدة</label>
                  <select
                    value={selectedUnit}
                    onChange={(e) => setSelectedUnit(e.target.value)}
                    disabled={!selectedSemester}
                  >
                    <option value="">اختر الوحدة</option>
                    {units.map((u) => (
                      <option key={u._id} value={u._id}>
                        {unitTitle(u)}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>عنوان القصة</label>
                  <input
                    type="text"
                    placeholder="مثال: قصة الأيام"
                    value={storyTitle}
                    onChange={(e) => setStoryTitle(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>رقم القصة</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="مثال: 1"
                    value={storyNumber}
                    onChange={(e) => setStoryNumber(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>وصف القصة</label>
                  <textarea
                    className="textarea"
                    placeholder="اكتب وصف القصة..."
                    value={storyDesc}
                    onChange={(e) => setStoryDesc(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>لغة القصة (محتوى القصة)</label>
                  <select
                    value={storyLang}
                    onChange={(e) => setStoryLang(e.target.value)}
                  >
                    <option value="ar">ar</option>
                    <option value="en">en</option>
                  </select>
                </div>

                <div className="field">
                  <label>صورة القصة</label>
                  <input
                    type="file"
                    onChange={(e) => setStoryImage(e.target.files[0])}
                  />
                </div>

                <div className="modal-actions">
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={!canSubmitStory}
                  >
                    إضافة القصة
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
            ) : (
              <form className="modal-form" onSubmit={submitPage}>
                <div className="hint">
                  <b>القصة الحالية:</b>{" "}
                  {currentStoryId ? String(currentStoryId) : "-"}
                </div>

                <div className="field">
                  <label>رقم الصفحة</label>
                  <input
                    type="number"
                    min="1"
                    placeholder="مثال: 1"
                    value={pageNumber}
                    onChange={(e) => setPageNumber(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>نص الصفحة</label>
                  <textarea
                    className="textarea"
                    placeholder="اكتب نص الصفحة..."
                    value={pageText}
                    onChange={(e) => setPageText(e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>لغة الصفحة (محتوى الصفحة)</label>
                  <select
                    value={pageLang}
                    onChange={(e) => setPageLang(e.target.value)}
                  >
                    <option value="ar">ar</option>
                    <option value="en">en</option>
                  </select>
                </div>

                <div className="field">
                  <label>صورة الصفحة</label>
                  <input
                    type="file"
                    onChange={(e) => setPageImage(e.target.files[0])}
                  />
                </div>

                <div className="modal-actions">
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={!canSubmitPage}
                  >
                    إضافة الصفحة
                  </button>
                  <button
                    className="btn btn-outline"
                    type="button"
                    onClick={closeModal}
                  >
                    إنهاء
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
