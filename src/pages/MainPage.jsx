// src/pages/MainPage.jsx
// Theme Component Library — BROWSER.
// Shows a card per page type with its version count. Clicking a card opens that
// type's first version; the Navbar then exposes V1..Vn + Back. All data comes
// from the auto-discovered catalog (src/pages/catalog.js) — nothing to hand-edit.

import { useNavigate } from "react-router-dom";
import { Layers, ArrowRight } from "lucide-react";
import { PAGE_TYPES, getVersions } from "./catalog";

const MainPage = () => {
  const navigate = useNavigate();

  return (
    <div className="h-[calc(100vh-72px)] w-full bg-theme-bg p-6 ipad:p-4 overflow-auto animate-page-enter">
      <div className="max-w-[1800px] mx-auto">
        {/* Header */}
        <div className="flex flex-col items-center text-center mb-8 ipad:mb-6">
          <div className="flex items-center gap-3 mb-2">
            <Layers className="w-7 h-7 text-primary" />
            <h1 className="text-2xl ipad:text-xl font-bold text-heading">
              Theme Component Library
            </h1>
          </div>
          <p className="text-sm text-theme-text-light">
            Browse a page type, preview its versions, then copy the page file into your project.
          </p>
        </div>

        {/* Page-type cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 ipad:gap-3">
          {PAGE_TYPES.map((type) => {
            const versions = getVersions(type.id);
            const count = versions.length;
            const disabled = count === 0;
            const Icon = type.icon;

            return (
              <button
                key={type.id}
                type="button"
                disabled={disabled}
                onClick={() => navigate(`/view/${type.id}/${versions[0].version}`)}
                className={`group relative flex flex-col items-start text-left
                            rounded-xl border p-6 ipad:p-4 shadow-lg transition-all duration-200
                            ${
                              disabled
                                ? "border-gray-200 bg-theme-secondary/60 opacity-50 cursor-not-allowed"
                                : "border-gray-100 bg-theme-secondary hover:shadow-xl hover:-translate-y-0.5 hover:border-primary/40 active:scale-[0.98]"
                            }`}
              >
                <div
                  className={`flex items-center justify-center w-12 h-12 ipad:w-10 ipad:h-10 rounded-lg mb-4 ipad:mb-3
                              ${disabled ? "bg-gray-100" : "bg-primary/10 group-hover:bg-primary/15"}`}
                >
                  <Icon className={`w-6 h-6 ${disabled ? "text-gray-400" : "text-primary"}`} />
                </div>

                <span className="text-lg ipad:text-base font-semibold text-heading leading-tight">
                  {type.label}
                </span>

                <span className="mt-1 text-sm text-theme-text-light">
                  {count === 0 ? "No versions yet" : `${count} version${count > 1 ? "s" : ""}`}
                </span>

                {!disabled && (
                  <ArrowRight className="absolute top-6 right-6 ipad:top-4 ipad:right-4 w-5 h-5 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MainPage;
