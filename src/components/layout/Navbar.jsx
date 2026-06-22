import { useNavigate, useLocation } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
import { Power, ArrowLeft, Info, Layers, Settings } from "lucide-react";
import Button from "../ui/Button";
import Logo from "../../assets/images/infosys_logo.png";
import SystemInfoModal from "../modals/SystemInfoModal";
import { getType, getVersions } from "../../pages/catalog";

// Parse "/view/:typeId/:version" → { typeId, version } (null when not a page view)
const parseView = (pathname) => {
  const parts = pathname.split("/").filter(Boolean); // ["view", typeId, version]
  if (parts[0] !== "view" || !parts[1]) return null;
  return { typeId: parts[1], version: Number(parts[2]) };
};

const Navbar = ({ onShutdown }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isScrolling, setIsScrolling] = useState(false);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [isInfoModalOpen, setIsInfoModalOpen] = useState(false);
  const scrollContainerRef = useRef(null);
  const scrollTimeoutRef = useRef(null);

  const view = parseView(location.pathname);
  const type = view ? getType(view.typeId) : null;
  const versions = view ? getVersions(view.typeId) : [];
  const isSettings = location.pathname === "/settings";

  // Scroll indicator effect
  useEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const handleScroll = () => {
      setIsScrolling(true);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
      scrollTimeoutRef.current = setTimeout(() => setIsScrolling(false), 1000);
    };

    scrollContainer.addEventListener("scroll", handleScroll);
    return () => {
      scrollContainer.removeEventListener("scroll", handleScroll);
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  // Detect overflow
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const checkOverflow = () => setHasOverflow(container.scrollWidth > container.clientWidth);
    checkOverflow();
    window.addEventListener("resize", checkOverflow);
    const timeoutId = setTimeout(checkOverflow, 100);

    return () => {
      window.removeEventListener("resize", checkOverflow);
      clearTimeout(timeoutId);
    };
  }, [location.pathname]);

  const handleWheel = (event) => {
    if (event.deltaY !== 0 && scrollContainerRef.current) {
      event.preventDefault();
      scrollContainerRef.current.scrollLeft += event.deltaY;
    }
  };

  return (
    <>
      <nav className="bg-white shadow-navbar-elegant border-b border-gray-300 px-6 ipad:px-4 py-3
                      grid grid-cols-[auto_1fr_auto] items-center gap-4 ipad:gap-3
                      min-h-[72px] [&_*]:!transition-none">
        {/* LEFT: Logo → back to library */}
        <div className="flex justify-start flex-shrink-0">
          <img
            src={Logo}
            alt="Logo"
            className="h-12 w-auto object-contain cursor-pointer hover:opacity-80 transition-opacity"
            onClick={() => navigate("/main-page")}
          />
        </div>

        {/* CENTER: library title OR version buttons for the active page type */}
        <div className="flex justify-center items-center overflow-hidden min-w-0">
          {view ? (
            // Page-type view → Back + version buttons
            <div className="flex items-center gap-3 w-full min-w-0">
              <Button
                variant="secondary"
                size="touchPanel"
                onClick={() => navigate("/main-page")}
                className="flex items-center space-x-2 ipad:px-3 ipad:py-2 flex-shrink-0"
                title="Back to Library"
              >
                <ArrowLeft className="w-4 h-4 md:w-5 md:h-5 ipad:w-4 ipad:h-4" />
                <span className="ipad:text-base">Library</span>
              </Button>

              {type && (
                <span className="hidden lg:inline text-sm font-semibold text-theme-text-light whitespace-nowrap flex-shrink-0">
                  {type.label}
                </span>
              )}

              <div className="relative flex-1 min-w-0">
                <div
                  ref={scrollContainerRef}
                  onWheel={handleWheel}
                  className={`flex space-x-3 ipad:space-x-2 w-full overflow-x-scroll overflow-y-hidden px-2 no-scrollbar
                              ${hasOverflow ? "justify-start" : "justify-center"}`}
                  style={{ WebkitOverflowScrolling: "touch" }}
                >
                  {versions.map((v) => {
                    const isActive = v.version === view.version;
                    return (
                      <Button
                        key={v.version}
                        variant={isActive ? "primary" : "secondary"}
                        size="touchPanel"
                        onClick={() => navigate(`/view/${view.typeId}/${v.version}`)}
                        className="ipad:px-3 ipad:py-2 whitespace-nowrap flex-shrink-0"
                      >
                        <span className="ipad:text-base">V{v.version}</span>
                      </Button>
                    );
                  })}
                </div>

                <div
                  className={`absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500 transition-opacity duration-300 hidden md:block ${
                    isScrolling ? "opacity-100" : "opacity-0"
                  }`}
                />
              </div>
            </div>
          ) : isSettings ? (
            // Settings → Back to Library + title
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                size="touchPanel"
                onClick={() => navigate("/main-page")}
                className="flex items-center space-x-2 ipad:px-3 ipad:py-2"
                title="Back to Library"
              >
                <ArrowLeft className="w-4 h-4 md:w-5 md:h-5 ipad:w-4 ipad:h-4" />
                <span className="ipad:text-base">Library</span>
              </Button>
              <h1 className="text-xl font-bold text-heading">Settings</h1>
            </div>
          ) : (
            // Library browser view → title
            <div className="flex items-center space-x-3">
              <Layers className="w-6 h-6 text-primary" />
              <h1 className="text-xl font-bold text-heading">Theme Component Library</h1>
            </div>
          )}
        </div>

        {/* RIGHT: Info + Settings + Shutdown */}
        <div className="flex items-center justify-end space-x-2 flex-shrink-0">
          <Button
            variant="secondary"
            size="touchPanel"
            onClick={() => setIsInfoModalOpen(true)}
            className="flex items-center space-x-2 ipad:px-3 ipad:py-2"
            title="System Information"
          >
            <Info className="w-4 h-4 md:w-5 md:h-5 ipad:w-4 ipad:h-4" />
          </Button>

          <Button
            variant={isSettings ? "primary" : "secondary"}
            size="touchPanel"
            onClick={() => navigate("/settings")}
            className="flex items-center space-x-2 ipad:px-3 ipad:py-2"
            title="Settings"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4 md:w-5 md:h-5 ipad:w-4 ipad:h-4" />
          </Button>

          <Button
            variant="danger"
            size="touchPanel"
            onClick={onShutdown}
            className="flex items-center space-x-2 ipad:px-3 ipad:py-2"
          >
            <Power className="w-4 h-4 md:w-5 md:h-5 ipad:w-4 ipad:h-4" />
            <span className="ipad:text-base">Shutdown</span>
          </Button>
        </div>
      </nav>

      <SystemInfoModal isOpen={isInfoModalOpen} onClose={() => setIsInfoModalOpen(false)} />
    </>
  );
};

export default Navbar;
