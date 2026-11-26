import React, { useRef } from 'react';
import { CVType, DensityScale, TemplateId } from '../types/cv';
import { TEMPLATES } from '../data/templates';
import {
  Download,
  Eye,
  FileDown,
  FileUp,
  LayoutGrid,
  RotateCcw,
} from 'lucide-react';

interface TopWorkspaceBarProps {
  cvType: CVType;
  onChangeCvType: (type: CVType) => void;
  templateId: TemplateId;
  onChangeTemplate: (id: TemplateId) => void;
  density: DensityScale;
  onChangeDensity: (density: DensityScale) => void;
  isSamplePreview: boolean;
  onToggleSamplePreview: () => void;
  onOpenGallery: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => void;
  onReset: () => void;
  onPrintPdf: () => void;
}

export const TopWorkspaceBar: React.FC<TopWorkspaceBarProps> = ({
  cvType,
  onChangeCvType,
  templateId,
  onChangeTemplate,
  density,
  onChangeDensity,
  isSamplePreview,
  onToggleSamplePreview,
  onOpenGallery,
  onExportJson,
  onImportJson,
  onReset,
  onPrintPdf,
}) => {
  const importInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="no-print bg-white border-b border-slate-200 sticky top-0 z-30">
      {/* Row 1: 3-Zone Top Bar Contract */}
      <header className="flex items-center justify-between gap-8 px-4 sm:px-6 py-3 border-b border-slate-100">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => e.preventDefault()}
          className="text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          CV Maker
        </a>

        {/* Zone 2: Clean Single-Line Nav Actions */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={onOpenGallery}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Template Gallery
          </button>
          <button
            type="button"
            onClick={onToggleSamplePreview}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSamplePreview ? 'Back to My CV' : 'Sample Preview'}
          </button>
          <button
            type="button"
            onClick={onExportJson}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => importInputRef.current?.click()}
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Import JSON
          </button>
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onPrintPdf}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Download / Print PDF
          </button>
        </div>
      </header>

      {/* Row 2: Workspace Mode, Template & Sample Toolbar */}
      <div className="px-4 sm:px-6 py-2.5 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          {/* Prominent CV Type Switcher */}
          <div
            className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg"
            role="group"
            aria-label="CV Type Switcher"
          >
            <button
              type="button"
              onClick={() => onChangeCvType('general')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                cvType === 'general'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              General CV
            </button>
            <button
              type="button"
              onClick={() => onChangeCvType('specialized')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                cvType === 'specialized'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Specialized CV
            </button>
          </div>

          {/* Template Dropdown */}
          <div className="flex items-center gap-2">
            <label htmlFor="template-select" className="sr-only">
              Select CV Template
            </label>
            <select
              id="template-select"
              value={templateId}
              onChange={(e) => onChangeTemplate(e.target.value as TemplateId)}
              className="px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 cursor-pointer max-w-[230px]"
            >
              <optgroup label="No Photo · ATS Corporate (20)">
                {TEMPLATES.filter((t) => !t.hasPhotoSlot).map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name} · {tpl.industryTag}
                  </option>
                ))}
              </optgroup>
              <optgroup label="With Photo · Executive & Modern (20)">
                {TEMPLATES.filter((t) => t.hasPhotoSlot).map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name} · {tpl.industryTag}
                  </option>
                ))}
              </optgroup>
            </select>

            <button
              type="button"
              onClick={onOpenGallery}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              All Templates (40)
            </button>
          </div>

          {/* Font Scale / Density Control */}
          <div
            className="flex items-center gap-1 p-1 bg-slate-200/75 rounded-lg"
            role="group"
            aria-label="Layout Density"
          >
            {(['compact', 'standard', 'relaxed'] as DensityScale[]).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => onChangeDensity(d)}
                className={`px-2.5 py-1 text-xs font-medium capitalize rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  density === d
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        {/* Right Toolbar Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleSamplePreview}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isSamplePreview
                ? 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
                : 'bg-white text-blue-700 border-blue-200 hover:bg-blue-50'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            {isSamplePreview ? 'Switch to My CV' : 'Load Sample Data (Test Preview)'}
          </button>

          <div className="flex md:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={onExportJson}
              title="Export JSON"
              className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
            >
              <FileDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              title="Import JSON"
              className="p-1.5 text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-100"
            >
              <FileUp className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Hidden JSON File Input */}
      <input
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onImportJson(file);
          e.target.value = '';
        }}
      />
    </div>
  );
};
