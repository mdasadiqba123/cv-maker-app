import React, { useMemo, useState } from 'react';
import { CVData, CVType, DensityScale, TemplateId } from '../types/cv';
import { TEMPLATES } from '../data/templates';
import { createSampleCVData } from '../data/sampleData';
import { CVPreviewSheet } from './CVPreviewSheet';
import { Check, Search, X } from 'lucide-react';

interface TemplateGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTemplateId: TemplateId;
  currentCvType: CVType;
  currentDensity: DensityScale;
  userData: CVData;
  onSelectTemplate: (templateId: TemplateId, applySample?: boolean, cvType?: CVType) => void;
}

type PhotoFilter = 'all' | 'ats' | 'photo';

export const TemplateGalleryModal: React.FC<TemplateGalleryModalProps> = ({
  isOpen,
  onClose,
  currentTemplateId,
  currentCvType,
  currentDensity,
  userData,
  onSelectTemplate,
}) => {
  const [galleryCvType, setGalleryCvType] = useState<CVType>(currentCvType);
  const [useSampleInGallery, setUseSampleInGallery] = useState<boolean>(true);
  const [photoFilter, setPhotoFilter] = useState<PhotoFilter>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEMPLATES.filter((tpl) => {
      if (photoFilter === 'ats' && tpl.hasPhotoSlot) return false;
      if (photoFilter === 'photo' && !tpl.hasPhotoSlot) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.industryTag.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.photoTag.toLowerCase().includes(q)
      );
    });
  }, [photoFilter, searchQuery]);

  const sampleWithPhoto = useMemo(
    () => createSampleCVData(galleryCvType, true),
    [galleryCvType]
  );
  const sampleNoPhoto = useMemo(
    () => createSampleCVData(galleryCvType, false),
    [galleryCvType]
  );

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="gallery-title"
    >
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 id="gallery-title" className="text-lg font-bold text-slate-900">
                Corporate Template Gallery (40 Templates)
              </h2>
              <p className="text-xs text-slate-500">
                20 No-Photo ATS layouts & 20 With-Photo executive templates crafted for corporate hiring.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* CV Type Toggle inside Gallery */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setGalleryCvType('general')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    galleryCvType === 'general'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  General CV
                </button>
                <button
                  type="button"
                  onClick={() => setGalleryCvType('specialized')}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    galleryCvType === 'specialized'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Specialized CV
                </button>
              </div>

              {/* Data Source Toggle */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setUseSampleInGallery(true)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    useSampleInGallery
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Sample Data
                </button>
                <button
                  type="button"
                  onClick={() => setUseSampleInGallery(false)}
                  className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    !useSampleInGallery
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  My CV Data
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close gallery"
                className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Category Filter + Search Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPhotoFilter('all')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  photoFilter === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                All Templates (40)
              </button>
              <button
                type="button"
                onClick={() => setPhotoFilter('ats')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  photoFilter === 'ats'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                No Photo · ATS (20)
              </button>
              <button
                type="button"
                onClick={() => setPhotoFilter('photo')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                  photoFilter === 'photo'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                With Photo (20)
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search role, style, or color..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
              />
            </div>
          </div>
        </div>

        {/* Template Grid */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-slate-50">
          {filteredTemplates.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-500">
              No templates match &ldquo;{searchQuery}&rdquo;. Try clearing your search filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((tpl) => {
                const isSelected = tpl.id === currentTemplateId;
                const previewData = useSampleInGallery
                  ? tpl.hasPhotoSlot
                    ? sampleWithPhoto
                    : sampleNoPhoto
                  : {
                      ...userData,
                      photo: {
                        ...userData.photo,
                        showPhoto: tpl.hasPhotoSlot ? true : userData.photo.showPhoto,
                      },
                    };

                return (
                  <div
                    key={tpl.id}
                    className={`group flex flex-col rounded-xl border bg-white overflow-hidden transition-all ${
                      isSelected
                        ? 'border-blue-600 ring-2 ring-blue-600/20'
                        : 'border-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {/* Miniature A4 Viewport */}
                    <button
                      type="button"
                      onClick={() => {
                        onSelectTemplate(tpl.id, useSampleInGallery, galleryCvType);
                        onClose();
                      }}
                      className="relative w-full h-[290px] bg-slate-100 overflow-hidden flex justify-center pt-3 cursor-pointer text-left"
                    >
                      <div
                        className="origin-top pointer-events-none select-none shadow-md"
                        style={{
                          transform: 'scale(0.26)',
                          width: '210mm',
                          height: '297mm',
                        }}
                      >
                        <CVPreviewSheet
                          data={previewData}
                          cvType={galleryCvType}
                          templateId={tpl.id}
                          density={currentDensity}
                          isMiniature
                        />
                      </div>
                    </button>

                    {/* Card Footer */}
                    <div className="p-4 border-t border-slate-200 flex items-center justify-between gap-3 bg-white">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0 border border-slate-200"
                            style={{ backgroundColor: tpl.swatchPrimary }}
                          />
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {tpl.name}
                          </div>
                        </div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">
                          {tpl.photoTag} · {tpl.industryTag}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          onSelectTemplate(tpl.id, useSampleInGallery, galleryCvType);
                          onClose();
                        }}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-900 text-white hover:bg-slate-800'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                        {isSelected ? 'Selected' : 'Use'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
