import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CVData,
  CVType,
  DensityScale,
  EditorSectionId,
  TemplateId,
} from './types/cv';
import { getTemplateMeta } from './data/templates';
import {
  calculateCompletion,
  createEmptyCVData,
  createSampleCVData,
} from './data/sampleData';
import { TopWorkspaceBar } from './components/TopWorkspaceBar';
import { FormEditor } from './components/FormEditor';
import { CVPreviewSheet } from './components/CVPreviewSheet';
import { TemplateGalleryModal } from './components/TemplateGalleryModal';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';

const STORAGE_KEY = 'portfoliomaker_v1_state';
const A4_WIDTH_PX = 793.7;
const A4_HEIGHT_PX = 1122.5;

interface PersistedState {
  cvType: CVType;
  templateId: TemplateId;
  density: DensityScale;
  userData: CVData;
  isSamplePreview: boolean;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && parsed.userData && parsed.userData.personal) {
        const empty = createEmptyCVData();
        return {
          cvType: parsed.cvType === 'specialized' ? 'specialized' : 'general',
          templateId: parsed.templateId || 'classic-ats-blue',
          density: parsed.density || 'standard',
          userData: {
            ...empty,
            ...parsed.userData,
            personal: {
              ...empty.personal,
              ...parsed.userData.personal,
            },
            photo: {
              ...empty.photo,
              ...(parsed.userData.photo || {}),
            },
            experience: Array.isArray(parsed.userData.experience)
              ? parsed.userData.experience
              : [],
          },
          isSamplePreview: Boolean(parsed.isSamplePreview),
        };
      }
    }
  } catch {
    // Fallback to clean initial state if storage is unreadable
  }

  return {
    cvType: 'general',
    templateId: 'classic-ats-blue',
    density: 'standard',
    userData: createEmptyCVData(),
    isSamplePreview: false,
  };
}

export default function App() {
  const initial = useMemo(() => loadInitialState(), []);

  const [cvType, setCvType] = useState<CVType>(initial.cvType);
  const [templateId, setTemplateId] = useState<TemplateId>(initial.templateId);
  const [density, setDensity] = useState<DensityScale>(initial.density);
  const [userData, setUserData] = useState<CVData>(initial.userData);
  const [isSamplePreview, setIsSamplePreview] = useState<boolean>(
    initial.isSamplePreview
  );
  const [activeSection, setActiveSection] = useState<EditorSectionId>('personal');
  const [mobilePane, setMobilePane] = useState<'editor' | 'preview'>('editor');
  const [isGalleryOpen, setIsGalleryOpen] = useState<boolean>(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState<boolean>(false);
  const [zoomMode, setZoomMode] = useState<'fit' | 0.75 | 1>('fit');
  const [fitScale, setFitScale] = useState<number>(0.72);
  const [isOverflowingA4, setIsOverflowingA4] = useState<boolean>(false);
  const [toast, setToast] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  const previewViewportRef = useRef<HTMLDivElement | null>(null);
  const sheetMeasureRef = useRef<HTMLDivElement | null>(null);

  const activeTemplate = getTemplateMeta(templateId);

  // Active CV data (either Sample Test Preview or user's own draft)
  const displayedData: CVData = useMemo(() => {
    if (isSamplePreview) {
      return createSampleCVData(cvType, activeTemplate.hasPhotoSlot);
    }
    return userData;
  }, [isSamplePreview, cvType, activeTemplate.hasPhotoSlot, userData]);

  const completion = useMemo(
    () => calculateCompletion(displayedData, cvType),
    [displayedData, cvType]
  );

  // Auto-save to localStorage
  useEffect(() => {
    try {
      const payload: PersistedState = {
        cvType,
        templateId,
        density,
        userData,
        isSamplePreview,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [cvType, templateId, density, userData, isSamplePreview]);

  // Measure preview viewport width for responsive Fit scaling
  useEffect(() => {
    const el = previewViewportRef.current;
    if (!el) return;

    const updateScale = () => {
      const availableWidth = el.clientWidth - 40;
      if (availableWidth > 100) {
        const computed = Math.min(1, Math.max(0.35, availableWidth / A4_WIDTH_PX));
        setFitScale(Number(computed.toFixed(3)));
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, [mobilePane]);

  // Detect if CV content exceeds 1 A4 page height
  useEffect(() => {
    const sheetEl = sheetMeasureRef.current;
    if (!sheetEl) return;
    const checkOverflow = () => {
      // Check slightly over 1122.5px (A4 height at 96dpi)
      setIsOverflowingA4(sheetEl.scrollHeight > A4_HEIGHT_PX + 12);
    };
    const id = requestAnimationFrame(checkOverflow);
    return () => cancelAnimationFrame(id);
  }, [displayedData, cvType, templateId, density]);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  };

  const handleTemplateChange = (
    nextId: TemplateId,
    applySample?: boolean,
    overrideCvType?: CVType
  ) => {
    const meta = getTemplateMeta(nextId);
    setTemplateId(nextId);
    if (overrideCvType) {
      setCvType(overrideCvType);
    }
    if (typeof applySample === 'boolean') {
      setIsSamplePreview(applySample);
    }
    setUserData((prev) => ({
      ...prev,
      photo: {
        ...prev.photo,
        showPhoto: meta.hasPhotoSlot,
      },
    }));
  };

  const handleDataUpdate = (updater: (prev: CVData) => CVData) => {
    if (isSamplePreview) {
      const seed = createSampleCVData(cvType, activeTemplate.hasPhotoSlot);
      setUserData(updater(seed));
      setIsSamplePreview(false);
    } else {
      setUserData(updater);
    }
  };

  const handleCopySampleToEdit = () => {
    const sample = createSampleCVData(cvType, activeTemplate.hasPhotoSlot);
    setUserData(sample);
    setIsSamplePreview(false);
    showToast('Sample CV copied to your editor. Every field is now editable.');
  };

  const handleExportJson = () => {
    const payload = {
      version: 1,
      exportedAt: new Date().toISOString(),
      cvType,
      templateId,
      density,
      data: displayedData,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const nameSlug = (displayedData.personal.fullName || 'my-cv')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    a.href = url;
    a.download = `${nameSlug || 'cvmaker'}-cv.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('CV JSON exported.');
  };

  const handleImportJson = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = typeof reader.result === 'string' ? reader.result : '';
        const parsed = JSON.parse(text);
        const importedData: CVData | undefined = parsed?.data || parsed;
        if (!importedData || !importedData.personal) {
          showToast('Invalid CV JSON file format.', 'error');
          return;
        }
        const empty = createEmptyCVData();
        setUserData({
          ...empty,
          ...importedData,
          personal: {
            ...empty.personal,
            ...importedData.personal,
          },
          photo: {
            ...empty.photo,
            ...(importedData.photo || {}),
          },
          experience: Array.isArray(importedData.experience)
            ? importedData.experience
            : [],
        });
        if (parsed.cvType === 'general' || parsed.cvType === 'specialized') {
          setCvType(parsed.cvType);
        }
        if (parsed.templateId) {
          setTemplateId(parsed.templateId);
        }
        if (parsed.density) {
          setDensity(parsed.density);
        }
        setIsSamplePreview(false);
        showToast('CV imported successfully.');
      } catch {
        showToast('Could not parse JSON file.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmReset = () => {
    setUserData(createEmptyCVData());
    setIsSamplePreview(false);
    setIsResetConfirmOpen(false);
    setActiveSection('personal');
    showToast('CV reset to blank draft.');
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const effectiveScale = zoomMode === 'fit' ? fitScale : zoomMode;

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* Top Bar & Workspace Toolbar */}
      <TopWorkspaceBar
        cvType={cvType}
        onChangeCvType={(next) => setCvType(next)}
        templateId={templateId}
        onChangeTemplate={(id) => handleTemplateChange(id)}
        density={density}
        onChangeDensity={setDensity}
        isSamplePreview={isSamplePreview}
        onToggleSamplePreview={() => setIsSamplePreview((prev) => !prev)}
        onOpenGallery={() => setIsGalleryOpen(true)}
        onExportJson={handleExportJson}
        onImportJson={handleImportJson}
        onReset={() => setIsResetConfirmOpen(true)}
        onPrintPdf={handlePrintPdf}
      />

      {/* Mobile Pane Switcher */}
      <div className="no-print lg:hidden px-4 py-2 bg-white border-b border-slate-200 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-full">
          <button
            type="button"
            onClick={() => setMobilePane('editor')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mobilePane === 'editor'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Edit CV ({completion.percent}%)
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('preview')}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-colors ${
              mobilePane === 'preview'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Live A4 Preview
          </button>
        </div>
      </div>

      {/* Split-Screen Workspace: Left 45% Editor | Right 55% Live Preview */}
      <main className="flex-1 flex flex-col lg:flex-row lg:h-[calc(100vh-105px)] lg:overflow-hidden print-main-reset">
        {/* Left Panel (45% width on desktop) */}
        <section
          className={`no-print w-full lg:w-[45%] lg:h-full overflow-hidden ${
            mobilePane === 'editor' ? 'block flex-1' : 'hidden lg:block'
          }`}
        >
          <FormEditor
            data={displayedData}
            cvType={cvType}
            templateId={templateId}
            activeSection={activeSection}
            onSelectSection={setActiveSection}
            onChangeData={handleDataUpdate}
            completion={completion}
            isSamplePreview={isSamplePreview}
            onExitSampleToEdit={handleCopySampleToEdit}
          />
        </section>

        {/* Right Panel (55% width on desktop): Real-Time A4 Preview */}
        <section
          className={`w-full lg:w-[55%] lg:h-full flex flex-col bg-slate-200/75 overflow-hidden print-only-container ${
            mobilePane === 'preview' ? 'flex flex-1' : 'hidden lg:flex'
          }`}
        >
          {/* Preview Status & Zoom Strip */}
          <div className="no-print px-5 py-2.5 bg-white/90 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-600 min-w-0">
              <span className="font-semibold text-slate-900 truncate">
                {activeTemplate.name}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="whitespace-nowrap">{activeTemplate.photoTag}</span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="whitespace-nowrap">
                {cvType === 'general' ? 'General CV' : 'Specialized CV'}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {isOverflowingA4 && (
                <button
                  type="button"
                  onClick={() => setDensity('compact')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800 cursor-pointer"
                  title="Content exceeds 1 A4 page height; click to apply Compact density"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Exceeds 1 page · Switch to Compact</span>
                </button>
              )}

              <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setZoomMode('fit')}
                  className={`px-2 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    zoomMode === 'fit'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Fit
                </button>
                <button
                  type="button"
                  onClick={() => setZoomMode(0.75)}
                  className={`px-2 py-1 text-xs font-medium rounded-md tabular-nums transition-colors cursor-pointer ${
                    zoomMode === 0.75
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  75%
                </button>
                <button
                  type="button"
                  onClick={() => setZoomMode(1)}
                  className={`px-2 py-1 text-xs font-medium rounded-md tabular-nums transition-colors cursor-pointer ${
                    zoomMode === 1
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  100%
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Scaled A4 Stage */}
          <div
            ref={previewViewportRef}
            className="flex-1 overflow-auto custom-scrollbar p-5 sm:p-6 flex justify-center items-start print-only-container"
          >
            <div
              className="print-only-container"
              style={{
                width: `${A4_WIDTH_PX * effectiveScale}px`,
                height: `${A4_HEIGHT_PX * effectiveScale}px`,
              }}
            >
              <div
                className="origin-top-left print-only-container"
                style={{
                  transform: `scale(${effectiveScale})`,
                  width: '210mm',
                }}
              >
                <CVPreviewSheet
                  sheetRef={sheetMeasureRef}
                  data={displayedData}
                  cvType={cvType}
                  templateId={templateId}
                  density={density}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Preview All Templates Modal */}
      <TemplateGalleryModal
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        currentTemplateId={templateId}
        currentCvType={cvType}
        currentDensity={density}
        userData={userData}
        onSelectTemplate={handleTemplateChange}
      />

      {/* Reset Confirmation Modal */}
      {isResetConfirmOpen && (
        <div
          className="no-print fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-sm w-full p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Reset CV Draft?
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  This clears your saved details and returns the editor to a blank CV. You can still load Sample Data anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsResetConfirmOpen(false)}
                className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="px-3.5 py-2 text-xs font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors"
              >
                Clear & Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-2.5 rounded-lg shadow-lg border bg-white border-slate-200 text-xs font-semibold text-slate-900">
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
