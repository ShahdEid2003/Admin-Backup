import React, { useMemo, useState, useEffect } from "react";
import "./exercises.css";
import axios from "axios";

const API_BASE = `${import.meta.env.VITE_BURL}`;

export default function ExercisesPage() {
  const [isOpen, setIsOpen] = useState(false);

  // ✅ لغة الإدارة (تنرسل كـ Header لكل API)
  const [uiLang, setUiLang] = useState("en"); // "en" | "ar"

  // dropdown state
  const [gradeId, setGradeId] = useState("");
  const [semesterId, setSemesterId] = useState("");
  const [unitId, setUnitId] = useState("");

  // step 1: create exercise
  // step 2: add questions
  const [step, setStep] = useState(1);

  // ====== Exercise form (Step 1) ======
  const [exerciseName, setExerciseName] = useState("");
  const [exerciseTitle, setExerciseTitle] = useState("");
  const [exerciseDescription, setExerciseDescription] = useState("");
  const [exerciseLang, setExerciseLang] = useState("en");
  const [exerciseNumber, setExerciseNumber] = useState("");

  // after create
  const [createdExerciseNumber, setCreatedExerciseNumber] = useState(null);

  // ====== Question form (Step 2) ======
  const [qNumber, setQNumber] = useState(1);
  const [instruction, setInstruction] = useState("");
  const [questionImage, setQuestionImage] = useState(null);

  const [choices, setChoices] = useState([
    { type: "text", text: "", image: null },
    { type: "text", text: "", image: null },
  ]);

  const [correctIndex, setCorrectIndex] = useState(0);
  const [level, setLevel] = useState("easy");
  const [questionLang, setQuestionLang] = useState("en");

  const [submitting, setSubmitting] = useState(false);

  // ✅ axios instance مع هيدر اللغة
  const api = useMemo(() => {
    return axios.create({
      baseURL: API_BASE,
      headers: {
        // بدّلها إذا الباك عندك يستخدم اسم هيدر مختلف مثل: "lang"
        "Accept-Language": uiLang,
      },
    });
  }, [uiLang]);

  // ESC close
  useEffect(() => {
    const onKeyDown = (e) => e.key === "Escape" && setIsOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // ====== dropdown data (axios بدل useFetch) ======
  const [grades, setGrades] = useState([]);
  const [gradesLoading, setGradesLoading] = useState(false);
  const [gradesErr, setGradesErr] = useState(null);

  const [semesters, setSemesters] = useState([]);
  const [semLoading, setSemLoading] = useState(false);
  const [semErr, setSemErr] = useState(null);

  const [units, setUnits] = useState([]);
  const [unitsLoading, setUnitsLoading] = useState(false);
  const [unitsErr, setUnitsErr] = useState(null);

  // ====== exercises list ======
  const [exercises, setExercises] = useState([]);
  const [exercisesLoading, setExercisesLoading] = useState(false);
  const [exercisesErr, setExercisesErr] = useState(null);

  // fetch grades (يتأثر بتغيير uiLang)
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
      } catch (e) {
        console.log(e);
        setGrades([]);
        setGradesErr(e);
      } finally {
        setGradesLoading(false);
      }
    }
    fetchGrades();
  }, [api]);

  // fetch semesters when grade changes (ويتأثر بتغيير uiLang)
  useEffect(() => {
    async function fetchSemesters() {
      setSemesterId("");
      setUnitId("");
      setUnits([]);
      setExercises([]);

      if (!gradeId) {
        setSemesters([]);
        return;
      }

      setSemLoading(true);
      setSemErr(null);
      try {
        const res = await api.get(`/grades/${gradeId}/semesters`);
        const sems = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];
        setSemesters(sems);
      } catch (e) {
        console.log(e);
        setSemesters([]);
        setSemErr(e);
      } finally {
        setSemLoading(false);
      }
    }
    fetchSemesters();
  }, [gradeId, api]);

  // fetch units when semester changes (ويتأثر بتغيير uiLang)
  useEffect(() => {
    async function fetchUnits() {
      setUnitId("");
      setExercises([]);

      if (!semesterId) {
        setUnits([]);
        return;
      }

      setUnitsLoading(true);
      setUnitsErr(null);
      try {
        const res = await api.get(`/semesters/${semesterId}/units`);
        const us = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];
        setUnits(us);
      } catch (e) {
        console.log(e);
        setUnits([]);
        setUnitsErr(e);
      } finally {
        setUnitsLoading(false);
      }
    }
    fetchUnits();
  }, [semesterId, api]);

  // fetch exercises for selected unit (ويتأثر بتغيير uiLang)
  useEffect(() => {
    async function fetchExercises() {
      if (!unitId) {
        setExercises([]);
        return;
      }

      setExercisesLoading(true);
      setExercisesErr(null);
      try {
        const res = await api.get(`/units/${unitId}/exercises`);
        const exs = Array.isArray(res.data?.exercises)
          ? res.data.exercises
          : Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data)
          ? res.data
          : [];
        setExercises(exs);
      } catch (e) {
        console.log(e);
        setExercises([]);
        setExercisesErr(e);
      } finally {
        setExercisesLoading(false);
      }
    }
    fetchExercises();
  }, [unitId, api]);

  const openModal = () => {
    setIsOpen(true);
    setStep(1);
  };

  const closeModal = () => {
    if (submitting) return;
    setIsOpen(false);
  };

  const resetAll = () => {
    setGradeId("");
    setSemesterId("");
    setUnitId("");

    setStep(1);
    setCreatedExerciseNumber(null);

    setExerciseName("");
    setExerciseTitle("");
    setExerciseDescription("");
    setExerciseLang("en");
    setExerciseNumber("");

    setQNumber(1);
    setInstruction("");
    setQuestionImage(null);

    setChoices([
      { type: "text", text: "", image: null },
      { type: "text", text: "", image: null },
    ]);

    setCorrectIndex(0);
    setLevel("easy");
    setQuestionLang("en");
  };

  // ====== Choices helpers ======
  const addChoice = () =>
    setChoices((prev) => [...prev, { type: "text", text: "", image: null }]);

  const removeChoice = (idx) =>
    setChoices((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (correctIndex === idx) setCorrectIndex(0);
      else if (correctIndex > idx) setCorrectIndex((x) => x - 1);
      return next.length
        ? next
        : [
            { type: "text", text: "", image: null },
            { type: "text", text: "", image: null },
          ];
    });

  const updateChoiceType = (idx, type) =>
    setChoices((prev) =>
      prev.map((c, i) => (i === idx ? { type, text: "", image: null } : c))
    );

  const updateChoiceText = (idx, value) =>
    setChoices((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, text: value } : c))
    );

  const updateChoiceImage = (idx, file) =>
    setChoices((prev) =>
      prev.map((c, i) => (i === idx ? { ...c, image: file } : c))
    );

  // ====== Validation ======
  const canCreateExercise = useMemo(() => {
    return (
      unitId &&
      exerciseName.trim() &&
      exerciseTitle.trim() &&
      String(exerciseNumber).trim() &&
      exerciseLang.trim()
    );
  }, [unitId, exerciseName, exerciseTitle, exerciseNumber, exerciseLang]);

  const canAddQuestion = useMemo(() => {
    const validOptions = choices.filter(
      (c) =>
        (c.type === "text" && c.text.trim()) ||
        (c.type === "image" && c.image instanceof File)
    );

    const correctIsValid = correctIndex >= 0 && correctIndex < choices.length;

    const correctChoice =
      correctIsValid &&
      ((choices[correctIndex]?.type === "text" &&
        choices[correctIndex]?.text?.trim()) ||
        (choices[correctIndex]?.type === "image" &&
          choices[correctIndex]?.image instanceof File));

    return (
      createdExerciseNumber !== null &&
      instruction.trim() &&
      validOptions.length >= 2 &&
      correctIsValid &&
      !!correctChoice &&
      Number(qNumber) >= 1
    );
  }, [createdExerciseNumber, instruction, choices, correctIndex, qNumber]);

  // =========================
  // Step 1: Create Exercise
  // =========================
  async function createExercise(e) {
    e.preventDefault();
    if (!canCreateExercise) return;

    try {
      setSubmitting(true);

      const payload = {
        name: exerciseName.trim(),
        title: exerciseTitle.trim(),
        exerciseNumber: Number(exerciseNumber),
        description: exerciseDescription?.trim() || "",
        lang: exerciseLang.trim(),
      };

      await api.post(`/units/${unitId}/exercises`, payload, {
        headers: { "Content-Type": "application/json" },
      });

      setCreatedExerciseNumber(Number(exerciseNumber));
      setStep(2);

      // تحديث لستة التمارين
      const res = await api.get(`/units/${unitId}/exercises`);
      const exs = Array.isArray(res.data?.exercises) ? res.data.exercises : [];
      setExercises(exs);
    } catch (err) {
      console.error("Create Exercise Error:", err.response?.data || err);
      const msg =
        err.response?.data?.message ||
        "فشل إنشاء التمرين (تأكد من exerciseNumber أنه غير مكرر)";
      alert(msg);
    } finally {
      setSubmitting(false);
    }
  }

  // =========================
  // Step 2: Add Question
  // =========================
  async function addQuestion(e) {
    e.preventDefault();

    if (!unitId || createdExerciseNumber == null) {
      alert("اختار وحدة وأنشئ تمرين أولاً");
      return;
    }

    const validOptions = choices.filter(
      (c) =>
        (c.type === "text" && c.text.trim()) ||
        (c.type === "image" && c.image instanceof File)
    );

    if (validOptions.length < 2) {
      alert("لازم خيارين على الأقل (نص أو صورة)");
      return;
    }

    const correctChoice = choices[correctIndex];
    const correctIsFilled =
      (correctChoice?.type === "text" && correctChoice?.text?.trim()) ||
      (correctChoice?.type === "image" && correctChoice?.image instanceof File);

    if (!correctIsFilled) {
      alert("حدد إجابة صحيحة من خيار مُعبّأ (نص أو صورة)");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("questionNumber", String(Number(qNumber)));
      formData.append("instruction", instruction.trim());
      formData.append("lang", questionLang || "en");
      formData.append("level", level || "easy");

      const optionsObjects = validOptions.map((opt, index) => ({
        id: `o${index + 1}`,
        label: opt.type === "text" ? opt.text.trim() : "",
      }));

      formData.append("options", JSON.stringify(optionsObjects));

      validOptions.forEach((opt, index) => {
        if (opt.type === "image" && opt.image instanceof File) {
          formData.append(`options[${index}]`, opt.image);
        }
      });

      const correctInValidIndex = validOptions.indexOf(correctChoice);
      if (correctInValidIndex === -1) {
        alert("الإجابة الصحيحة لازم تكون من الخيارات المعبّأة فقط");
        return;
      }

      formData.append(
        "correctAnswers",
        JSON.stringify([optionsObjects[correctInValidIndex].id])
      );

      if (questionImage instanceof File) {
        formData.append("questionImage", questionImage);
      }

      await api.post(
        `/units/${unitId}/exercises/${createdExerciseNumber}/questions`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      alert("تمت إضافة السؤال ✅");

      setQNumber((n) => Number(n) + 1);
      setInstruction("");
      setQuestionImage(null);
      setChoices([
        { type: "text", text: "", image: null },
        { type: "text", text: "", image: null },
      ]);
      setCorrectIndex(0);
    } catch (err) {
      console.error("Add Question Error:", err?.response?.data || err);
      alert(
        err?.response?.data?.error ||
          err?.response?.data?.message ||
          "Failed to add question"
      );
    } finally {
      setSubmitting(false);
    }
  }

  // finish
  const finishAndClose = () => {
    closeModal();
    resetAll();
  };

  // عناوين حسب اللغة إن وُجد translations (Fallback)
  const unitTitle = (u) => {
    if (u?.title) return u.title;
    const t = u?.translations?.find((x) => x.lang === uiLang);
    if (t?.title) return t.title;
    const ar = u?.translations?.find((x) => x.lang === "ar")?.title;
    return ar || `Unit ${u?.unitNumber ?? ""}`;
  };

  const semesterTitle = (s) => {
    if (s?.title) return s.title;
    const t = s?.translations?.find((x) => x.lang === uiLang);
    if (t?.title) return t.title;
    const ar = s?.translations?.find((x) => x.lang === "ar")?.title;
    return ar || `Semester ${s?.semesterNumber ?? ""}`;
  };

  return (
    <div className="ex-page" dir="rtl">
      {/* ====== header ====== */}
      <div className="ex-top">
        <div className="ex-headings">
          <h1 className="page-title">إدارة التمارين</h1>
          <p className="page-subtitle">إضافة / عرض / إدارة التمارين والأسئلة</p>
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
            <span className="btn-plus">+</span> إضافة تمرين
          </button>
        </div>
      </div>

      {/* ====== selectors (outside modal) ====== */}
      <div className="main-card">
        <div className="filters">
          <div className="field">
            <label>الصف</label>
            <select
              value={gradeId}
              onChange={(e) => setGradeId(e.target.value)}
              disabled={gradesLoading || submitting}
            >
              <option value="">
                {gradesLoading ? "جاري تحميل الصفوف..." : "اختر الصف"}
              </option>
              {grades.map((g) => (
                <option key={g._id || g.id} value={g._id || g.id}>
                  {g.title || g.name}
                </option>
              ))}
            </select>
            {!!gradesErr && (
              <div className="error-text">
                {gradesErr?.message || String(gradesErr)}
              </div>
            )}
          </div>

          <div className="field">
            <label>الفصل</label>
            <select
              value={semesterId}
              onChange={(e) => setSemesterId(e.target.value)}
              disabled={!gradeId || semLoading || submitting}
            >
              <option value="">
                {!gradeId
                  ? "اختر الصف أولاً"
                  : semLoading
                  ? "جاري تحميل الفصول..."
                  : "اختر الفصل"}
              </option>
              {semesters.map((s) => (
                <option key={s._id || s.id} value={s._id || s.id}>
                  {semesterTitle(s)}
                </option>
              ))}
            </select>
            {!!semErr && (
              <div className="error-text">
                {semErr?.message || String(semErr)}
              </div>
            )}
          </div>

          <div className="field">
            <label>الوحدة</label>
            <select
              value={unitId}
              onChange={(e) => setUnitId(e.target.value)}
              disabled={!semesterId || unitsLoading || submitting}
            >
              <option value="">
                {!semesterId
                  ? "اختر الفصل أولاً"
                  : unitsLoading
                  ? "جاري تحميل الوحدات..."
                  : "اختر الوحدة"}
              </option>
              {units.map((u) => (
                <option key={u._id || u.id} value={u._id || u.id}>
                  {unitTitle(u)}
                </option>
              ))}
            </select>
            {!!unitsErr && (
              <div className="error-text">
                {unitsErr?.message || String(unitsErr)}
              </div>
            )}
          </div>
        </div>

        <div className="hint-box">
          اختر صف/فصل/وحدة لعرض التمارين. بعدها يمكنك إضافة تمرين جديد من زر
          “إضافة تمرين”.
        </div>
      </div>

      {/* ====== exercises list ====== */}
      <div className="main-card">
        <div className="card-head">
          <h2 className="card-title">تمارين الوحدة</h2>
          <span className="card-sub">
            {unitId
              ? `عدد التمارين: ${exercises.length}`
              : "اختر وحدة لعرض التمارين"}
          </span>
        </div>

        {!unitId && (
          <div className="empty-state">ابدأ باختيار وحدة من الأعلى 👆</div>
        )}

        {unitId && exercisesLoading && (
          <div className="loading">جاري تحميل التمارين...</div>
        )}

        {unitId && !!exercisesErr && (
          <div className="error-box">
            {exercisesErr?.message || String(exercisesErr)}
          </div>
        )}

        {unitId &&
          !exercisesLoading &&
          !exercisesErr &&
          exercises.length === 0 && (
            <div className="empty-state">لا يوجد تمارين في هذه الوحدة.</div>
          )}

        {unitId &&
          !exercisesLoading &&
          !exercisesErr &&
          exercises.length > 0 && (
            <div className="ex-grid">
              {exercises
                .slice()
                .sort(
                  (a, b) => (a.exerciseNumber ?? 0) - (b.exerciseNumber ?? 0)
                )
                .map((ex) => (
                  <div className="ex-card" key={ex._id}>
                    <div className="ex-card-top">
                      <div className="ex-badge">#{ex.exerciseNumber}</div>
                      <div className="ex-slug">{ex.slug}</div>
                    </div>

                    <div className="ex-title">{ex.title}</div>
                    <div className="ex-desc">{ex.description}</div>
                  </div>
                ))}
            </div>
          )}
      </div>

      {/* ====== modal ====== */}
      {isOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target.classList.contains("modal-overlay")) closeModal();
          }}
        >
          <div className="modal-box" role="dialog" aria-modal="true">
            <div className="modal-header">
              <h2>
                {step === 1
                  ? "إضافة تمرين جديد"
                  : `إضافة أسئلة للتمرين رقم: ${createdExerciseNumber}`}
              </h2>
              <button className="x-btn" onClick={closeModal} aria-label="close">
                ×
              </button>
            </div>

            {/* ====== STEP 1 FORM ====== */}
            {step === 1 && (
              <form className="modal-form" onSubmit={createExercise}>
                <div className="row-2">
                  <div className="field">
                    <label>اسم التمرين (name)</label>
                    <input
                      type="text"
                      placeholder='مثال: "nine exercise"'
                      value={exerciseName}
                      onChange={(e) => setExerciseName(e.target.value)}
                    />
                  </div>

                  <div className="field">
                    <label>عنوان التمرين (title)</label>
                    <input
                      type="text"
                      placeholder='مثال: "Previous & Next Number Exercise"'
                      value={exerciseTitle}
                      onChange={(e) => setExerciseTitle(e.target.value)}
                    />
                  </div>
                </div>

                <div className="row-2">
                  <div className="field">
                    <label>رقم التمرين (exerciseNumber)</label>
                    <input
                      type="number"
                      placeholder="مثال: 9"
                      value={exerciseNumber}
                      onChange={(e) => setExerciseNumber(e.target.value)}
                      min="1"
                    />
                    <div className="correct-hint" style={{ marginTop: 6 }}>
                      لازم يكون رقم غير مكرر داخل نفس الوحدة.
                    </div>
                  </div>

                  <div className="field">
                    <label>لغة التمرين (lang)</label>
                    <select
                      value={exerciseLang}
                      onChange={(e) => setExerciseLang(e.target.value)}
                    >
                      <option value="en">en</option>
                      <option value="ar">ar</option>
                    </select>
                  </div>
                </div>

                <div className="field">
                  <label>وصف التمرين (description)</label>
                  <input
                    type="text"
                    placeholder='مثال: "anything for now..."'
                    value={exerciseDescription}
                    onChange={(e) => setExerciseDescription(e.target.value)}
                  />
                </div>

                <div className="modal-actions">
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={!canCreateExercise || submitting}
                  >
                    {submitting ? "جارٍ إنشاء التمرين..." : "إنشاء التمرين"}
                  </button>

                  <button
                    className="btn btn-outline"
                    type="button"
                    onClick={finishAndClose}
                    disabled={submitting}
                  >
                    إلغاء
                  </button>
                </div>
              </form>
            )}

            {/* ====== STEP 2 FORM ====== */}
            {step === 2 && (
              <form className="modal-form" onSubmit={addQuestion}>
                <div className="row-2">
                  <div className="field">
                    <label>رقم السؤال (questionNumber)</label>
                    <input
                      type="number"
                      value={qNumber}
                      onChange={(e) => setQNumber(Number(e.target.value))}
                      min="1"
                    />
                  </div>

                  <div className="field">
                    <label>المستوى (level)</label>
                    <select
                      value={level}
                      onChange={(e) => setLevel(e.target.value)}
                    >
                      <option value="easy">easy</option>
                      <option value="medium">medium</option>
                      <option value="hard">hard</option>
                    </select>
                  </div>
                </div>

                <div className="row-2">
                  <div className="field">
                    <label>لغة السؤال (lang)</label>
                    <select
                      value={questionLang}
                      onChange={(e) => setQuestionLang(e.target.value)}
                    >
                      <option value="en">en</option>
                      <option value="ar">ar</option>
                    </select>
                  </div>

                  <div className="field">
                    <label>صورة السؤال (questionImage)</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        setQuestionImage(e.target.files?.[0] || null)
                      }
                    />
                  </div>
                </div>

                <div className="field">
                  <label>نص السؤال (instruction)</label>
                  <input
                    type="text"
                    placeholder="اكتب نص السؤال هنا..."
                    value={instruction}
                    onChange={(e) => setInstruction(e.target.value)}
                  />
                </div>

                <div className="choices-head">
                  <span className="choices-title">الخيارات</span>
                  <button
                    type="button"
                    className="add-choice"
                    onClick={addChoice}
                  >
                    <span className="mini-plus">+</span> إضافة خيار
                  </button>
                </div>

                <div className="choices-list">
                  {choices.map((c, idx) => (
                    <div className="choice-row" key={idx}>
                      <select
                        value={c.type}
                        onChange={(e) => updateChoiceType(idx, e.target.value)}
                        disabled={submitting}
                      >
                        <option value="text">نص</option>
                        <option value="image">صورة</option>
                      </select>

                      {c.type === "text" && (
                        <input
                          className="choice-input"
                          type="text"
                          placeholder={`الخيار ${idx + 1}`}
                          value={c.text}
                          onChange={(e) =>
                            updateChoiceText(idx, e.target.value)
                          }
                          disabled={submitting}
                        />
                      )}

                      {c.type === "image" && (
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            updateChoiceImage(idx, e.target.files?.[0] || null)
                          }
                          disabled={submitting}
                        />
                      )}
                      <div className="d-flex justify-content-start gap-5 pt-3 pb-2">
                        <button
                          type="button"
                          className={`correct-btn ${
                            correctIndex === idx ? "active" : ""
                          }`}
                          onClick={() => setCorrectIndex(idx)}
                          title="تحديد كإجابة صحيحة"
                          aria-label="correct"
                          disabled={submitting}
                        >
                          ✓
                        </button>

                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => removeChoice(idx)}
                          title="حذف الخيار"
                          aria-label="remove"
                          disabled={choices.length <= 2 || submitting}
                        >
                          —
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="correct-hint">
                  اضغط على علامة الصح لتحديد الإجابة الصحيحة (نص أو صورة)
                </div>

                <div className="modal-actions">
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={!canAddQuestion || submitting}
                  >
                    {submitting ? "جارٍ إضافة السؤال..." : "إضافة سؤال"}
                  </button>

                  <button
                    className="btn btn-outline"
                    type="button"
                    onClick={finishAndClose}
                    disabled={submitting}
                    title="إغلاق"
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
