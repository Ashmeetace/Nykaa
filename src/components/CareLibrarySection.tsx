import { ArrowRight, Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { IngredientEntry, LibraryTab, RoutineEntry, SafetyEntry } from '../types/store';

interface CareLibrarySectionProps {
  activeTab: LibraryTab;
  searchQuery: string;
  onChangeTab: (tab: LibraryTab) => void;
  onChangeSearch: (q: string) => void;
  ingredients: IngredientEntry[];
  routines: RoutineEntry[];
  safetyGuides: SafetyEntry[];
  onFindProductsByIngredient: (ingredientName: string) => void;
}

type SelectedDoc =
  | { kind: 'ingredient'; item: IngredientEntry }
  | { kind: 'routine'; item: RoutineEntry }
  | { kind: 'safety'; item: SafetyEntry };

const LIBRARY_PAGE_SIZE = 12;

export function CareLibrarySection({
  activeTab,
  searchQuery,
  onChangeTab,
  onChangeSearch,
  ingredients,
  routines,
  safetyGuides,
  onFindProductsByIngredient,
}: CareLibrarySectionProps) {
  const [visibleCount, setVisibleCount] = useState(LIBRARY_PAGE_SIZE);
  const [selectedDoc, setSelectedDoc] = useState<SelectedDoc | null>(null);

  useEffect(() => {
    setVisibleCount(LIBRARY_PAGE_SIZE);
  }, [activeTab, searchQuery]);

  useEffect(() => {
    if (!selectedDoc) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedDoc(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [selectedDoc]);

  const q = searchQuery.trim().toLowerCase();

  const filteredIngredients = useMemo(() => {
    if (!q) return ingredients;
    return ingredients.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.primaryFunctions.toLowerCase().includes(q) ||
        item.suitableTypes.toLowerCase().includes(q)
    );
  }, [ingredients, q]);

  const filteredRoutines = useMemo(() => {
    if (!q) return routines;
    return routines.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.guidance.toLowerCase().includes(q) ||
        item.tipOrFrequency.toLowerCase().includes(q)
    );
  }, [routines, q]);

  const filteredSafety = useMemo(() => {
    if (!q) return safetyGuides;
    return safetyGuides.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.guidance.toLowerCase().includes(q) ||
        item.importantNote.toLowerCase().includes(q)
    );
  }, [safetyGuides, q]);

  const totalMatching =
    activeTab === 'ingredients'
      ? filteredIngredients.length
      : activeTab === 'routines'
        ? filteredRoutines.length
        : filteredSafety.length;

  const tabs: { id: LibraryTab; label: string; count: number }[] = [
    { id: 'ingredients', label: 'Active Ingredients', count: ingredients.length },
    { id: 'routines', label: 'Routine Guides', count: routines.length },
    { id: 'safety', label: 'Safety & Pairing', count: safetyGuides.length },
  ];

  const extractCleanIngredientQuery = (name: string) =>
    name.replace(/\s*\([^)]*\)/g, '').split('&')[0].trim();

  return (
    <section
      id="library"
      className="border-t border-[#E8E1E2] bg-white py-16 lg:py-24"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Segmented Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-[#E8E1E2]">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D91464] mb-2">
              Formulation & Care Library
            </p>
            <h2
              className="font-editorial text-3xl sm:text-4xl font-semibold text-[#181416] leading-tight"
              style={{ textWrap: 'balance' }}
            >
              Ingredients, step-by-step routines, and safe active pairing.
            </h2>
            <p className="mt-2.5 text-sm text-[#5E5458] leading-relaxed">
              Every active profile, morning and evening routine, and ingredient safety guide from
              our beauty advisor knowledge base—searchable alongside the storefront.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Care library sections"
            className="inline-flex items-center gap-1 p-1 bg-[#F3EFEF] rounded-xl self-start lg:self-auto overflow-x-auto max-w-full"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeTab(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    active
                      ? 'bg-white text-[#181416] shadow-xs'
                      : 'text-[#5E5458] hover:text-[#181416]'
                  }`}
                >
                  {tab.label} <span className="opacity-65 ml-0.5">({tab.count})</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Library Search Bar */}
        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 sm:max-w-md">
            <Search
              className="w-4 h-4 text-[#5E5458] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder={
                activeTab === 'ingredients'
                  ? 'Search niacinamide, ceramides, retinol, salicylic...'
                  : activeTab === 'routines'
                    ? 'Search oily morning, retinol schedule, curly hair...'
                    : 'Search pilling, SPF, purging, pregnancy, barrier...'
              }
              aria-label="Search care library"
              className="w-full h-10 pl-9 pr-8 text-sm bg-[#FAF8F7] border border-[#E8E1E2] rounded-lg focus:outline-none focus:border-[#D91464]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onChangeSearch('')}
                aria-label="Clear library search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5E5458] hover:text-[#181416]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <p className="text-xs text-[#5E5458] tabular-nums">
            Showing {Math.min(visibleCount, totalMatching)} of {totalMatching} entries
          </p>
        </div>

        {/* Tab Grids */}
        {totalMatching > 0 ? (
          <>
            {activeTab === 'ingredients' && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredIngredients.slice(0, visibleCount).map((ing) => (
                  <article
                    key={ing.id}
                    onClick={() => setSelectedDoc({ kind: 'ingredient', item: ing })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedDoc({ kind: 'ingredient', item: ing });
                      }
                    }}
                    className="group p-5 rounded-xl bg-[#FAF8F7] border border-[#E8E1E2] hover:border-[#D91464] transition-colors cursor-pointer flex flex-col justify-between gap-3 focus-visible:outline-2 focus-visible:outline-[#D91464]"
                  >
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5E5458] truncate tabular-nums">
                        {ing.id} · {ing.category}
                      </p>
                      <h3 className="mt-1.5 font-editorial text-lg font-semibold text-[#181416] group-hover:text-[#D91464] transition-colors">
                        {ing.name}
                      </h3>
                      <p className="mt-2 text-xs text-[#5E5458] leading-relaxed line-clamp-3">
                        {ing.primaryFunctions}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#E8E1E2] flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#5E5458] truncate">
                        {ing.recommendedConcentration || ing.suitableTypes}
                      </span>
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[#5E5458] group-hover:text-[#D91464] shrink-0 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}

            {activeTab === 'routines' && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredRoutines.slice(0, visibleCount).map((rtn) => (
                  <article
                    key={rtn.id}
                    onClick={() => setSelectedDoc({ kind: 'routine', item: rtn })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedDoc({ kind: 'routine', item: rtn });
                      }
                    }}
                    className="group p-5 rounded-xl bg-[#FAF8F7] border border-[#E8E1E2] hover:border-[#D91464] transition-colors cursor-pointer flex flex-col justify-between gap-3 focus-visible:outline-2 focus-visible:outline-[#D91464]"
                  >
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5E5458] tabular-nums">
                        {rtn.id} · {rtn.category}
                      </p>
                      <h3 className="mt-1.5 font-editorial text-lg font-semibold text-[#181416] group-hover:text-[#D91464] transition-colors">
                        {rtn.title}
                      </h3>
                      <p className="mt-2 text-xs text-[#5E5458] leading-relaxed line-clamp-3">
                        {rtn.guidance}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#E8E1E2] flex items-center justify-between gap-3 text-xs">
                      <span className="text-[#5E5458] truncate">
                        {rtn.tipOrFrequency || 'Read full step-by-step guide'}
                      </span>
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[#5E5458] group-hover:text-[#D91464] shrink-0 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}

            {activeTab === 'safety' && (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-5">
                {filteredSafety.slice(0, visibleCount).map((saf) => (
                  <article
                    key={saf.id}
                    onClick={() => setSelectedDoc({ kind: 'safety', item: saf })}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedDoc({ kind: 'safety', item: saf });
                      }
                    }}
                    className="group p-5 rounded-xl bg-[#FAF8F7] border border-[#E8E1E2] hover:border-[#D91464] transition-colors cursor-pointer flex flex-col justify-between gap-3 focus-visible:outline-2 focus-visible:outline-[#D91464]"
                  >
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#5E5458] tabular-nums">
                        {saf.id} · {saf.category}
                      </p>
                      <h3 className="mt-1.5 font-editorial text-lg font-semibold text-[#181416] group-hover:text-[#D91464] transition-colors">
                        {saf.title}
                      </h3>
                      <p className="mt-2 text-xs text-[#5E5458] leading-relaxed line-clamp-3">
                        {saf.guidance}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#E8E1E2] flex items-center justify-between gap-3 text-xs">
                      <span className="text-[#5E5458] truncate">
                        {saf.importantNote || 'View safety precautions'}
                      </span>
                      <ArrowRight
                        className="w-3.5 h-3.5 text-[#5E5458] group-hover:text-[#D91464] shrink-0 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}

            {visibleCount < totalMatching && (
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + LIBRARY_PAGE_SIZE)}
                  className="px-6 py-2.5 min-h-[42px] text-xs font-semibold bg-[#181416] text-white hover:bg-[#D91464] rounded-lg transition-colors"
                >
                  Load More ({Math.min(LIBRARY_PAGE_SIZE, totalMatching - visibleCount)} more)
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="mt-8 py-12 px-6 rounded-xl bg-[#FAF8F7] border border-[#E8E1E2] text-center">
            <p className="font-editorial text-xl font-semibold text-[#181416]">
              No matching entries in this section
            </p>
            <p className="mt-1.5 text-xs text-[#5E5458]">
              Try clearing your search or switching to another library tab.
            </p>
            <button
              type="button"
              onClick={() => onChangeSearch('')}
              className="mt-4 px-4 py-2 text-xs font-semibold bg-[#D91464] text-white rounded-lg hover:bg-[#B50F52] transition-colors"
            >
              Clear Search
            </button>
          </div>
        )}
      </div>

      {/* Reference Entry Detail Modal */}
      {selectedDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#181416]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedDoc(null)}
        >
          <div
            className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#FAF8F7] rounded-2xl border border-[#E8E1E2] shadow-2xl p-6 sm:p-8 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedDoc(null)}
              aria-label="Close guide"
              className="absolute top-5 right-5 w-9 h-9 rounded-full bg-white border border-[#E8E1E2] flex items-center justify-center text-[#181416] hover:border-[#D91464] transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {selectedDoc.kind === 'ingredient' && (
              <div className="space-y-5 pr-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D91464] tabular-nums">
                    {selectedDoc.item.id} · {selectedDoc.item.category}
                  </p>
                  <h3 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[#181416]">
                    {selectedDoc.item.name}
                  </h3>
                </div>

                <div className="space-y-4 text-sm text-[#5E5458] leading-relaxed">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416] mb-1">
                      Primary Functions
                    </h4>
                    <p className="text-[#181416]">{selectedDoc.item.primaryFunctions}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E8E1E2]">
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416] mb-1">
                        Suitable Skin / Hair Types
                      </h4>
                      <p>{selectedDoc.item.suitableTypes}</p>
                    </div>
                    {selectedDoc.item.recommendedConcentration && (
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416] mb-1">
                          Recommended Concentration
                        </h4>
                        <p>{selectedDoc.item.recommendedConcentration}</p>
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#E8E1E2]">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416] mb-1">
                      How to Use
                    </h4>
                    <p>{selectedDoc.item.howToUse}</p>
                  </div>

                  <div className="pt-3 border-t border-[#E8E1E2]">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416] mb-1">
                      Precautions
                    </h4>
                    <p className="text-xs leading-relaxed">{selectedDoc.item.precautions}</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E8E1E2] flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const cleanName = extractCleanIngredientQuery(selectedDoc.item.name);
                      setSelectedDoc(null);
                      onFindProductsByIngredient(cleanName);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#D91464] hover:bg-[#B50F52] text-white rounded-lg transition-colors"
                  >
                    <span>
                      Shop Formulations with {extractCleanIngredientQuery(selectedDoc.item.name)}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {selectedDoc.kind === 'routine' && (
              <div className="space-y-5 pr-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D91464] tabular-nums">
                    {selectedDoc.item.id} · {selectedDoc.item.category}
                  </p>
                  <h3 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[#181416]">
                    {selectedDoc.item.title}
                  </h3>
                </div>

                <div className="space-y-4 text-sm text-[#5E5458] leading-relaxed">
                  {selectedDoc.item.steps.length > 1 ? (
                    <ol className="space-y-2.5 divide-y divide-[#E8E1E2] border-y border-[#E8E1E2]">
                      {selectedDoc.item.steps.map((step, i) => (
                        <li key={i} className="py-3 flex items-start gap-3">
                          <span className="font-semibold text-[#D91464] tabular-nums shrink-0">
                            0{i + 1}.
                          </span>
                          <span className="text-[#181416]">{step}</span>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="text-[#181416]">{selectedDoc.item.guidance}</p>
                  )}

                  {selectedDoc.item.tipOrFrequency && (
                    <div className="pt-2">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416] mb-1">
                        Key Tip & Frequency
                      </h4>
                      <p>{selectedDoc.item.tipOrFrequency}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {selectedDoc.kind === 'safety' && (
              <div className="space-y-5 pr-8">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#D91464] tabular-nums">
                    {selectedDoc.item.id} · {selectedDoc.item.category}
                  </p>
                  <h3 className="mt-1.5 font-editorial text-2xl sm:text-3xl font-semibold text-[#181416]">
                    {selectedDoc.item.title}
                  </h3>
                </div>

                <div className="space-y-4 text-sm text-[#5E5458] leading-relaxed">
                  {selectedDoc.item.bulletPoints.length > 1 ? (
                    <ul className="space-y-2.5 divide-y divide-[#E8E1E2] border-y border-[#E8E1E2]">
                      {selectedDoc.item.bulletPoints.map((pt, i) => (
                        <li key={i} className="py-3 text-[#181416]">
                          {pt}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-[#181416]">{selectedDoc.item.guidance}</p>
                  )}

                  {selectedDoc.item.importantNote && (
                    <div className="pt-3 border-t border-[#E8E1E2]">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[#181416] mb-1">
                        Important Note
                      </h4>
                      <p>{selectedDoc.item.importantNote}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
