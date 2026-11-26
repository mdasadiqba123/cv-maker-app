import React, { useRef } from 'react';
import {
  CVData,
  CVType,
  CompletionStats,
  EditorSectionId,
  TemplateId,
} from '../types/cv';
import { getTemplateMeta } from '../data/templates';
import { SAMPLE_AVATAR_URL } from '../data/sampleData';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Plus,
  Trash2,
  User,
} from 'lucide-react';

interface FormEditorProps {
  data: CVData;
  cvType: CVType;
  templateId: TemplateId;
  activeSection: EditorSectionId;
  onSelectSection: (section: EditorSectionId) => void;
  onChangeData: (updater: (prev: CVData) => CVData) => void;
  completion: CompletionStats;
  isSamplePreview: boolean;
  onExitSampleToEdit: () => void;
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const FormEditor: React.FC<FormEditorProps> = ({
  data,
  cvType,
  templateId,
  activeSection,
  onSelectSection,
  onChangeData,
  completion,
  isSamplePreview,
  onExitSampleToEdit,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const template = getTemplateMeta(templateId);

  const sections: { id: EditorSectionId; label: string }[] =
    cvType === 'general'
      ? [
          { id: 'personal', label: 'Personal & Summary' },
          { id: 'experience', label: 'Experience' },
          { id: 'projects', label: 'Projects' },
          { id: 'certificates', label: 'Certifications' },
          { id: 'skills', label: 'Technical Skills' },
          { id: 'achievements', label: 'Achievements' },
          { id: 'education', label: 'Education' },
        ]
      : [
          { id: 'personal', label: 'Personal & Summary' },
          { id: 'skills', label: 'Skills' },
          { id: 'experience', label: 'Experience' },
          { id: 'projects', label: 'Projects' },
          { id: 'certificates', label: 'Certificates' },
          { id: 'achievements', label: 'Achievements' },
          { id: 'education', label: 'Education' },
        ];

  const activeIndex = sections.findIndex((s) => s.id === activeSection);
  const prevSection = activeIndex > 0 ? sections[activeIndex - 1] : null;
  const nextSection =
    activeIndex < sections.length - 1 ? sections[activeIndex + 1] : null;

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      onChangeData((prev) => ({
        ...prev,
        photo: {
          ...prev.photo,
          dataUrl: result,
          showPhoto: true,
        },
      }));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updatePersonal = (field: keyof CVData['personal'], value: string) => {
    onChangeData((prev) => ({
      ...prev,
      personal: {
        ...prev.personal,
        [field]: value,
      },
    }));
  };

  const activeSkills =
    cvType === 'general' ? data.generalSkills : data.specializedSkills;

  const updateSkillList = (
    updater: (list: CVData['generalSkills']) => CVData['generalSkills']
  ) => {
    onChangeData((prev) =>
      cvType === 'general'
        ? { ...prev, generalSkills: updater(prev.generalSkills) }
        : { ...prev, specializedSkills: updater(prev.specializedSkills) }
    );
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-colors';
  const labelClass = 'block text-xs font-semibold text-slate-700 mb-1';

  return (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Sample Mode Notice Banner */}
      {isSamplePreview && (
        <div className="px-5 py-2.5 bg-blue-50 border-b border-blue-200 flex items-center justify-between gap-3">
          <p className="text-xs text-blue-900">
            Viewing <span className="font-semibold">Sample Test Preview</span>. Switch back or copy it to customize.
          </p>
          <button
            type="button"
            onClick={onExitSampleToEdit}
            className="px-3 py-1 text-xs font-semibold text-blue-700 bg-white border border-blue-300 rounded-md hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0"
          >
            Copy to My CV & Edit
          </button>
        </div>
      )}

      {/* Completion Progress Meter */}
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="text-xs font-semibold text-slate-900 tabular-nums">
            CV {completion.percent}% Complete{' '}
            <span className="text-slate-400 font-normal mx-1">·</span>{' '}
            <span className="text-slate-600 font-medium">
              {completion.filledSections} of {completion.totalSections} sections filled
            </span>
          </div>
          <span className="text-xs text-slate-500 whitespace-nowrap">
            Auto-saved locally
          </span>
        </div>
        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-600 transition-all duration-200 rounded-full"
            style={{ width: `${completion.percent}%` }}
          />
        </div>
      </div>

      {/* Step-by-Step Section Tabs */}
      <div className="px-4 py-2.5 border-b border-slate-200 bg-white overflow-x-auto custom-scrollbar">
        <div className="flex items-center gap-1 min-w-max">
          {sections.map((sec, idx) => {
            const isActive = sec.id === activeSection;
            const isFilled = completion.sectionStatus[sec.id];
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onSelectSection(sec.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <span className="tabular-nums opacity-75">{idx + 1}.</span>
                <span>{sec.label}</span>
                {isFilled && (
                  <Check
                    className={`w-3.5 h-3.5 ${
                      isActive ? 'text-sky-300' : 'text-emerald-600'
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Form Body */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-6">
        {/* SECTION 1: PERSONAL & CONTACT */}
        {activeSection === 'personal' && (
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Personal & Contact Details
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {cvType === 'general'
                  ? 'General CV formats your name centered at the top with location and a single-row contact bar.'
                  : 'Specialized CV formats your name left-aligned in bold blue with a split LinkedIn/GitHub and Email/Mobile header.'}
              </p>
            </div>

            {/* Profile Photo Controls */}
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3.5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-xs font-bold text-slate-900">
                    Profile Photo{' '}
                    <span className="font-normal text-slate-500">
                      · {template.photoTag}
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {template.hasPhotoSlot
                      ? 'Active for the selected With Photo template.'
                      : 'Optional on ATS templates; toggle on anytime to include a header portrait.'}
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 cursor-pointer select-none shrink-0">
                  <input
                    type="checkbox"
                    checked={data.photo.showPhoto}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        photo: { ...prev.photo, showPhoto: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span className="text-xs font-medium text-slate-700">
                    Show on CV
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div
                  className={`w-16 h-16 shrink-0 bg-slate-200 border border-slate-300 overflow-hidden flex items-center justify-center ${
                    data.photo.shape === 'circle' ? 'rounded-full' : 'rounded-xl'
                  }`}
                >
                  {data.photo.dataUrl ? (
                    <img
                      src={data.photo.dataUrl}
                      alt="Profile preview"
                      className="w-full h-full object-cover"
                      style={{
                        objectPosition: `${data.photo.offsetX}% ${data.photo.offsetY}%`,
                        transform: `scale(${data.photo.zoom})`,
                      }}
                    />
                  ) : (
                    <User className="w-6 h-6 text-slate-400" />
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors"
                  >
                    <ImagePlus className="w-3.5 h-3.5" />
                    Upload Photo
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData((prev) => ({
                        ...prev,
                        photo: {
                          ...prev.photo,
                          dataUrl: SAMPLE_AVATAR_URL,
                          showPhoto: true,
                        },
                      }))
                    }
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    Use Sample Portrait
                  </button>
                  {data.photo.dataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        onChangeData((prev) => ({
                          ...prev,
                          photo: { ...prev.photo, dataUrl: '', showPhoto: false },
                        }))
                      }
                      className="px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>

              {(data.photo.dataUrl || data.photo.showPhoto) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
                  <div>
                    <span className={labelClass}>Frame Shape</span>
                    <div className="inline-flex p-0.5 bg-slate-200/70 rounded-lg">
                      <button
                        type="button"
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            photo: { ...prev.photo, shape: 'circle' },
                          }))
                        }
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                          data.photo.shape === 'circle'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Circular
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            photo: { ...prev.photo, shape: 'rounded-square' },
                          }))
                        }
                        className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                          data.photo.shape === 'rounded-square'
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Rounded Square
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Zoom ({data.photo.zoom.toFixed(2)}x)
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="2"
                      step="0.05"
                      value={data.photo.zoom}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          photo: { ...prev.photo, zoom: parseFloat(e.target.value) },
                        }))
                      }
                      className="w-full accent-blue-600"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Horizontal Position ({data.photo.offsetX}%)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={data.photo.offsetX}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          photo: { ...prev.photo, offsetX: parseInt(e.target.value, 10) },
                        }))
                      }
                      className="w-full accent-blue-600"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Vertical Position ({data.photo.offsetY}%)
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={data.photo.offsetY}
                      onChange={(e) =>
                        onChangeData((prev) => ({
                          ...prev,
                          photo: { ...prev.photo, offsetY: parseInt(e.target.value, 10) },
                        }))
                      }
                      className="w-full accent-blue-600"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Personal Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass} htmlFor="full-name">
                  Full Name
                </label>
                <input
                  id="full-name"
                  type="text"
                  value={data.personal.fullName}
                  onChange={(e) => updatePersonal('fullName', e.target.value)}
                  placeholder="e.g. Ananya Sharma"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="headline">
                  Target Role / Job Headline
                </label>
                <input
                  id="headline"
                  type="text"
                  value={data.personal.headline || ''}
                  onChange={(e) => updatePersonal('headline', e.target.value)}
                  placeholder="e.g. Software Engineer · Full-Stack"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="location">
                  City / Location & Pincode
                </label>
                <input
                  id="location"
                  type="text"
                  value={data.personal.location}
                  onChange={(e) => updatePersonal('location', e.target.value)}
                  placeholder="e.g. Bengaluru, Karnataka - 560034"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="phone">
                  Phone / Mobile
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={data.personal.phone}
                  onChange={(e) => updatePersonal('phone', e.target.value)}
                  placeholder="e.g. +91 98765 43210"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="email">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  value={data.personal.email}
                  onChange={(e) => updatePersonal('email', e.target.value)}
                  placeholder="e.g. ananya.sharma@devmail.in"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="linkedin">
                  LinkedIn URL
                </label>
                <input
                  id="linkedin"
                  type="url"
                  value={data.personal.linkedin}
                  onChange={(e) => updatePersonal('linkedin', e.target.value)}
                  placeholder="e.g. linkedin.com/in/ananya-sharma-dev"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="github">
                  GitHub URL
                </label>
                <input
                  id="github"
                  type="url"
                  value={data.personal.github}
                  onChange={(e) => updatePersonal('github', e.target.value)}
                  placeholder="e.g. github.com/ananyasharma"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="portfolio">
                  Portfolio / Website (Optional)
                </label>
                <input
                  id="portfolio"
                  type="url"
                  value={data.personal.portfolio || ''}
                  onChange={(e) => updatePersonal('portfolio', e.target.value)}
                  placeholder="e.g. ananyasharma.dev"
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass} htmlFor="languages">
                  Spoken Languages (Optional)
                </label>
                <input
                  id="languages"
                  type="text"
                  value={data.personal.languages || ''}
                  onChange={(e) => updatePersonal('languages', e.target.value)}
                  placeholder="e.g. English (Fluent), Hindi (Native)"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={labelClass} htmlFor="summary">
                  Professional Summary / Career Objective
                </label>
                <textarea
                  id="summary"
                  rows={3}
                  value={data.personal.summary || ''}
                  onChange={(e) => updatePersonal('summary', e.target.value)}
                  placeholder="2–3 concise lines highlighting your core skills, experience, and measurable impact for hiring managers..."
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        )}

        {/* SECTION: WORK EXPERIENCE & INTERNSHIPS */}
        {activeSection === 'experience' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Work Experience & Internships
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add full-time roles, internships, or industrial training with action-oriented impact bullets.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onChangeData((prev) => ({
                    ...prev,
                    experience: [
                      ...(prev.experience ?? []),
                      {
                        id: makeId('exp'),
                        company: '',
                        role: '',
                        employmentType: 'Full-time',
                        location: '',
                        duration: '',
                        bullets: ['', ''],
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Experience
              </button>
            </div>

            <div className="space-y-4">
              {(data.experience ?? []).map((exp, eIdx) => (
                <div
                  key={exp.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-800 tabular-nums">
                      Experience #{eIdx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={eIdx === 0}
                        onClick={() =>
                          onChangeData((prev) => {
                            const next = [...(prev.experience ?? [])];
                            [next[eIdx - 1], next[eIdx]] = [next[eIdx], next[eIdx - 1]];
                            return { ...prev, experience: next };
                          })
                        }
                        title="Move up"
                        className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={eIdx === (data.experience ?? []).length - 1}
                        onClick={() =>
                          onChangeData((prev) => {
                            const next = [...(prev.experience ?? [])];
                            [next[eIdx], next[eIdx + 1]] = [next[eIdx + 1], next[eIdx]];
                            return { ...prev, experience: next };
                          })
                        }
                        title="Move down"
                        className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            experience: (prev.experience ?? []).filter(
                              (item) => item.id !== exp.id
                            ),
                          }))
                        }
                        title="Delete experience"
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Job Title / Role</label>
                      <input
                        type="text"
                        value={exp.role}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            experience: (prev.experience ?? []).map((item) =>
                              item.id === exp.id ? { ...item, role: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="e.g. Software Engineering Intern"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Company / Organization</label>
                      <input
                        type="text"
                        value={exp.company}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            experience: (prev.experience ?? []).map((item) =>
                              item.id === exp.id ? { ...item, company: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="e.g. Razorpay Software Pvt. Ltd."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Employment Type</label>
                      <select
                        value={exp.employmentType}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            experience: (prev.experience ?? []).map((item) =>
                              item.id === exp.id
                                ? { ...item, employmentType: e.target.value }
                                : item
                            ),
                          }))
                        }
                        className={inputClass}
                      >
                        <option value="Full-time">Full-time</option>
                        <option value="Internship">Internship</option>
                        <option value="Part-time">Part-time</option>
                        <option value="Contract">Contract</option>
                        <option value="Freelance">Freelance</option>
                        <option value="">None / Hide</option>
                      </select>
                    </div>

                    <div>
                      <label className={labelClass}>Duration</label>
                      <input
                        type="text"
                        value={exp.duration}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            experience: (prev.experience ?? []).map((item) =>
                              item.id === exp.id ? { ...item, duration: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="e.g. May 2025 – Aug 2025"
                        className={inputClass}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className={labelClass}>Location (Optional)</label>
                      <input
                        type="text"
                        value={exp.location}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            experience: (prev.experience ?? []).map((item) =>
                              item.id === exp.id ? { ...item, location: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="e.g. Bengaluru, India (Hybrid)"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <span className={labelClass}>Impact Bullet Points</span>
                      {exp.bullets.length < 6 && (
                        <button
                          type="button"
                          onClick={() =>
                            onChangeData((prev) => ({
                              ...prev,
                              experience: (prev.experience ?? []).map((item) =>
                                item.id === exp.id
                                  ? { ...item, bullets: [...item.bullets, ''] }
                                  : item
                              ),
                            }))
                          }
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                        >
                          + Add Bullet
                        </button>
                      )}
                    </div>

                    {exp.bullets.map((bullet, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-2">
                        <textarea
                          rows={2}
                          value={bullet}
                          onChange={(e) =>
                            onChangeData((prev) => ({
                              ...prev,
                              experience: (prev.experience ?? []).map((item) =>
                                item.id === exp.id
                                  ? {
                                      ...item,
                                      bullets: item.bullets.map((b, i) =>
                                        i === bIdx ? e.target.value : b
                                      ),
                                    }
                                  : item
                              ),
                            }))
                          }
                          placeholder={`Responsibility & measurable outcome #${bIdx + 1}`}
                          className={inputClass}
                        />
                        {exp.bullets.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              onChangeData((prev) => ({
                                ...prev,
                                experience: (prev.experience ?? []).map((item) =>
                                  item.id === exp.id
                                    ? {
                                        ...item,
                                        bullets: item.bullets.filter((_, i) => i !== bIdx),
                                      }
                                    : item
                                ),
                              }))
                            }
                            className="p-2 text-slate-400 hover:text-red-600 rounded-lg shrink-0 mt-1"
                            title="Remove bullet"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {(data.experience ?? []).length === 0 && (
                <div className="p-8 text-center border border-dashed border-slate-300 rounded-xl">
                  <p className="text-xs text-slate-500 mb-3">
                    No work experience or internships added yet. Click below to add your experience.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData((prev) => ({
                        ...prev,
                        experience: [
                          {
                            id: makeId('exp'),
                            company: '',
                            role: '',
                            employmentType: 'Internship',
                            location: '',
                            duration: '',
                            bullets: ['', ''],
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add First Experience
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SECTION 2: SKILLS */}
        {activeSection === 'skills' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {cvType === 'general' ? 'Technical Skills' : 'Categorized Skills'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {cvType === 'general'
                    ? 'Grouped into Programming & Web Technologies, Data & Tools, or custom skill groups.'
                    : 'Organized into Languages, Frameworks, Tools/Platforms, Soft Skills, and custom categories.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  updateSkillList((list) => [
                    ...list,
                    { id: makeId('skill'), label: '', items: '' },
                  ])
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                {cvType === 'general' ? 'Add Skill Group' : 'Add Skill Category'}
              </button>
            </div>

            <div className="space-y-3">
              {activeSkills.map((group) => (
                <div
                  key={group.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={group.label}
                      onChange={(e) =>
                        updateSkillList((list) =>
                          list.map((g) =>
                            g.id === group.id ? { ...g, label: e.target.value } : g
                          )
                        )
                      }
                      placeholder={
                        cvType === 'general'
                          ? 'Skill Group Title (e.g. Cloud & DevOps)'
                          : 'Category Name (e.g. Languages)'
                      }
                      className={inputClass}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateSkillList((list) =>
                          list.filter((g) => g.id !== group.id)
                        )
                      }
                      title="Remove skill group"
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={group.items}
                    onChange={(e) =>
                      updateSkillList((list) =>
                        list.map((g) =>
                          g.id === group.id ? { ...g, items: e.target.value } : g
                        )
                      )
                    }
                    placeholder="Comma-separated skills (e.g. TypeScript, React, Node.js, PostgreSQL)"
                    className={inputClass}
                  />
                </div>
              ))}

              {activeSkills.length === 0 && (
                <div className="p-6 text-center border border-dashed border-slate-300 rounded-xl">
                  <p className="text-xs text-slate-500">
                    No skill groups yet. Click the button above to add one.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SECTION 3: PROJECTS */}
        {activeSection === 'projects' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Projects</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add 2–4 impactful projects with 2–5 action-oriented bullets each.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onChangeData((prev) => ({
                    ...prev,
                    projects: [
                      ...prev.projects,
                      {
                        id: makeId('proj'),
                        title: '',
                        linkLabel: 'GitHub',
                        linkUrl: '',
                        dateRange: '',
                        toolsUsed: '',
                        bullets: ['', ''],
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Project
              </button>
            </div>

            <div className="space-y-4">
              {data.projects.map((project, pIdx) => (
                <div
                  key={project.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-800 tabular-nums">
                      Project #{pIdx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={pIdx === 0}
                        onClick={() =>
                          onChangeData((prev) => {
                            const next = [...prev.projects];
                            [next[pIdx - 1], next[pIdx]] = [next[pIdx], next[pIdx - 1]];
                            return { ...prev, projects: next };
                          })
                        }
                        title="Move up"
                        className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={pIdx === data.projects.length - 1}
                        onClick={() =>
                          onChangeData((prev) => {
                            const next = [...prev.projects];
                            [next[pIdx], next[pIdx + 1]] = [next[pIdx + 1], next[pIdx]];
                            return { ...prev, projects: next };
                          })
                        }
                        title="Move down"
                        className="p-1.5 text-slate-500 hover:text-slate-900 disabled:opacity-30 rounded"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeData((prev) => ({
                            ...prev,
                            projects: prev.projects.filter((p) => p.id !== project.id),
                          }))
                        }
                        title="Delete project"
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className={labelClass}>Project Title</label>
                      <input
                        type="text"
                        value={project.title}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === project.id ? { ...p, title: e.target.value } : p
                            ),
                          }))
                        }
                        placeholder="e.g. PulseGrid — Distributed API Latency Monitor"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Link Label</label>
                      <input
                        type="text"
                        value={project.linkLabel}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === project.id
                                ? { ...p, linkLabel: e.target.value }
                                : p
                            ),
                          }))
                        }
                        placeholder="e.g. GitHub or Live Demo"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Project URL</label>
                      <input
                        type="url"
                        value={project.linkUrl}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === project.id ? { ...p, linkUrl: e.target.value } : p
                            ),
                          }))
                        }
                        placeholder="https://github.com/..."
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Date / Date Range</label>
                      <input
                        type="text"
                        value={project.dateRange}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === project.id
                                ? { ...p, dateRange: e.target.value }
                                : p
                            ),
                          }))
                        }
                        placeholder="e.g. Jan 2026 – Apr 2026"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>
                        Tools Used{' '}
                        <span className="font-normal text-slate-400">
                          ({cvType === 'specialized' ? 'shown on CV' : 'Specialized CV only'})
                        </span>
                      </label>
                      <input
                        type="text"
                        value={project.toolsUsed}
                        onChange={(e) =>
                          onChangeData((prev) => ({
                            ...prev,
                            projects: prev.projects.map((p) =>
                              p.id === project.id
                                ? { ...p, toolsUsed: e.target.value }
                                : p
                            ),
                          }))
                        }
                        placeholder="e.g. React, TypeScript, Node.js, Docker"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Bullet points */}
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between">
                      <span className={labelClass}>Bullet Points (2–5 recommended)</span>
                      {project.bullets.length < 6 && (
                        <button
                          type="button"
                          onClick={() =>
                            onChangeData((prev) => ({
                              ...prev,
                              projects: prev.projects.map((p) =>
                                p.id === project.id
                                  ? { ...p, bullets: [...p.bullets, ''] }
                                  : p
                              ),
                            }))
                          }
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                        >
                          + Add Bullet
                        </button>
                      )}
                    </div>

                    {project.bullets.map((bullet, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-2">
                        <textarea
                          rows={2}
                          value={bullet}
                          onChange={(e) =>
                            onChangeData((prev) => ({
                              ...prev,
                              projects: prev.projects.map((p) =>
                                p.id === project.id
                                  ? {
                                      ...p,
                                      bullets: p.bullets.map((b, i) =>
                                        i === bIdx ? e.target.value : b
                                      ),
                                    }
                                  : p
                              ),
                            }))
                          }
                          placeholder={`Impact bullet #${bIdx + 1} (include metrics & outcome)`}
                          className={inputClass}
                        />
                        {project.bullets.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              onChangeData((prev) => ({
                                ...prev,
                                projects: prev.projects.map((p) =>
                                  p.id === project.id
                                    ? {
                                        ...p,
                                        bullets: p.bullets.filter((_, i) => i !== bIdx),
                                      }
                                    : p
                                ),
                              }))
                            }
                            className="p-2 text-slate-400 hover:text-red-600 rounded-lg shrink-0 mt-1"
                            title="Remove bullet"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              {data.projects.length === 0 && (
                <div className="p-8 text-center border border-dashed border-slate-300 rounded-xl">
                  <p className="text-xs text-slate-500 mb-3">
                    No projects added yet. Add your first project to see it appear on the CV preview immediately.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData((prev) => ({
                        ...prev,
                        projects: [
                          {
                            id: makeId('proj'),
                            title: '',
                            linkLabel: 'GitHub',
                            linkUrl: '',
                            dateRange: '',
                            toolsUsed: '',
                            bullets: ['', ''],
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add First Project
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SECTION 4: CERTIFICATIONS / CERTIFICATES */}
        {activeSection === 'certificates' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {cvType === 'general' ? 'Certifications' : 'Certificates'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Title & Issuer appear left-aligned; Month/Year appears right-aligned.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onChangeData((prev) => ({
                    ...prev,
                    certificates: [
                      ...prev.certificates,
                      { id: makeId('cert'), title: '', issuer: '', date: '' },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Certificate
              </button>
            </div>

            <div className="space-y-3">
              {data.certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
                      <div className="sm:col-span-2">
                        <label className={labelClass}>Certificate Title</label>
                        <input
                          type="text"
                          value={cert.title}
                          onChange={(e) =>
                            onChangeData((prev) => ({
                              ...prev,
                              certificates: prev.certificates.map((c) =>
                                c.id === cert.id ? { ...c, title: e.target.value } : c
                              ),
                            }))
                          }
                          placeholder="e.g. AWS Certified Developer – Associate"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Month / Year</label>
                        <input
                          type="text"
                          value={cert.date}
                          onChange={(e) =>
                            onChangeData((prev) => ({
                              ...prev,
                              certificates: prev.certificates.map((c) =>
                                c.id === cert.id ? { ...c, date: e.target.value } : c
                              ),
                            }))
                          }
                          placeholder="e.g. Feb 2026"
                          className={inputClass}
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className={labelClass}>Issuing Organization</label>
                        <input
                          type="text"
                          value={cert.issuer}
                          onChange={(e) =>
                            onChangeData((prev) => ({
                              ...prev,
                              certificates: prev.certificates.map((c) =>
                                c.id === cert.id ? { ...c, issuer: e.target.value } : c
                              ),
                            }))
                          }
                          placeholder="e.g. Amazon Web Services"
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeData((prev) => ({
                          ...prev,
                          certificates: prev.certificates.filter((c) => c.id !== cert.id),
                        }))
                      }
                      className="p-2 text-slate-400 hover:text-red-600 rounded-lg shrink-0 mt-5"
                      title="Delete certificate"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {data.certificates.length === 0 && (
                <div className="p-6 text-center border border-dashed border-slate-300 rounded-xl">
                  <p className="text-xs text-slate-500">
                    No certificates added yet. Click &ldquo;Add Certificate&rdquo; above.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SECTION 5: ACHIEVEMENTS */}
        {activeSection === 'achievements' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Achievements</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {cvType === 'specialized'
                    ? 'Highlighted section in Specialized CV for hackathons, coding ratings, and trainings.'
                    : 'Optional in General CV. Toggle below to include or hide on your General CV.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onChangeData((prev) => ({
                    ...prev,
                    achievements: [...prev.achievements, ''],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Achievement
              </button>
            </div>

            {cvType === 'general' && (
              <label className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer">
                <span className="text-xs font-semibold text-slate-800">
                  Include Achievements section in General CV
                </span>
                <input
                  type="checkbox"
                  checked={data.showAchievementsInGeneral}
                  onChange={(e) =>
                    onChangeData((prev) => ({
                      ...prev,
                      showAchievementsInGeneral: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
              </label>
            )}

            <div className="space-y-2.5">
              {data.achievements.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <textarea
                    rows={2}
                    value={item}
                    onChange={(e) =>
                      onChangeData((prev) => ({
                        ...prev,
                        achievements: prev.achievements.map((a, i) =>
                          i === idx ? e.target.value : a
                        ),
                      }))
                    }
                    placeholder="e.g. Winner (1st of 180 teams) at Smart India Hackathon 2025..."
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChangeData((prev) => ({
                        ...prev,
                        achievements: prev.achievements.filter((_, i) => i !== idx),
                      }))
                    }
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg shrink-0 mt-1"
                    title="Delete achievement"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {data.achievements.length === 0 && (
                <div className="p-6 text-center border border-dashed border-slate-300 rounded-xl">
                  <p className="text-xs text-slate-500">
                    No achievements added yet. Add hackathon wins, competitive programming milestones, or trainings.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SECTION 6: EDUCATION */}
        {activeSection === 'education' && (
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">Education</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Institution & City on top row; Degree/CGPA & Duration italicized below.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onChangeData((prev) => ({
                    ...prev,
                    education: [
                      ...prev.education,
                      {
                        id: makeId('edu'),
                        institution: '',
                        location: '',
                        degree: '',
                        score: '',
                        duration: '',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Education
              </button>
            </div>

            <div className="space-y-3.5">
              {data.education.map((edu) => (
                <div
                  key={edu.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
                      <div>
                        <label className={labelClass}>Institution Name</label>
                        <input
                          type="text"
                          value={edu.institution}
                          onChange={(e) =>
                            onChangeData((prev) => ({
                              ...prev,
                              education: prev.education.map((item) =>
                                item.id === edu.id
                                  ? { ...item, institution: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          placeholder="e.g. NIT Karnataka, Surathkal"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>City, State</label>
                        <input
                          type="text"
                          value={edu.location}
                          onChange={(e) =>
                            onChangeData((prev) => ({
                              ...prev,
                              education: prev.education.map((item) =>
                                item.id === edu.id
                                  ? { ...item, location: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          placeholder="e.g. Surathkal, Karnataka"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Degree / Board & CGPA / Percentage
                        </label>
                        <input
                          type="text"
                          value={edu.degree}
                          onChange={(e) =>
                            onChangeData((prev) => ({
                              ...prev,
                              education: prev.education.map((item) =>
                                item.id === edu.id
                                  ? { ...item, degree: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          placeholder="e.g. B.Tech in CSE · CGPA: 9.14 / 10.0"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Duration / Date Range</label>
                        <input
                          type="text"
                          value={edu.duration}
                          onChange={(e) =>
                            onChangeData((prev) => ({
                              ...prev,
                              education: prev.education.map((item) =>
                                item.id === edu.id
                                  ? { ...item, duration: e.target.value }
                                  : item
                              ),
                            }))
                          }
                          placeholder="e.g. Aug 2022 – May 2026"
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeData((prev) => ({
                          ...prev,
                          education: prev.education.filter((item) => item.id !== edu.id),
                        }))
                      }
                      className="p-2 text-slate-400 hover:text-red-600 rounded-lg shrink-0 mt-5"
                      title="Delete education entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {data.education.length === 0 && (
                <div className="p-6 text-center border border-dashed border-slate-300 rounded-xl">
                  <p className="text-xs text-slate-500">
                    No education entries added yet. Click &ldquo;Add Education&rdquo; above.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Step Navigation */}
      <div className="px-5 py-3 border-t border-slate-200 bg-slate-50/70 flex items-center justify-between gap-4">
        <button
          type="button"
          disabled={!prevSection}
          onClick={() => prevSection && onSelectSection(prevSection.id)}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          {prevSection ? prevSection.label : 'Start'}
        </button>

        <span className="text-xs text-slate-500 tabular-nums">
          Step {activeIndex + 1} of {sections.length}
        </span>

        <button
          type="button"
          disabled={!nextSection}
          onClick={() => nextSection && onSelectSection(nextSection.id)}
          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-40 disabled:pointer-events-none transition-colors"
        >
          {nextSection ? nextSection.label : 'Complete'}
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
