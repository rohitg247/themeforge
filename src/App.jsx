import { useState, useEffect, Suspense } from "react";
import {
  MemoryRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
  useParams,
  Navigate,
} from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import ShutdownScreen from "./components/ShutdownScreen";
import ShutdownModal from "./components/modals/ShutdownModal";
import ErrorBoundary from "./components/ErrorBoundary";
import OrientationGate from "./components/OrientationGate";
import { ProcessorConnectionProvider } from "./context/ProcessorConnectionContext";
import { CallProvider } from "./context/CallContext";

// Shell pages
import LandingPage from "./pages/LandingPage";
import MainPage from "./pages/MainPage";
import SettingsPage from "./pages/SettingsPage";

// Auto-discovered page catalog (the library content)
import { findVersion } from "./pages/catalog";

// Helper: shows the Navbar above page content for the library + page-view routes
const ContentWrapper = ({ children, onShutdown }) => {
  const location = useLocation();
  const showNavbar =
    location.pathname === "/main-page" ||
    location.pathname === "/settings" ||
    location.pathname.startsWith("/view/");

  return (
    <>
      {showNavbar && <Navbar onShutdown={onShutdown} />}
      <div key={location.pathname} className="flex-1 overflow-hidden">
        {children}
      </div>
    </>
  );
};

// Resolves /view/:typeId/:version → the page component from the catalog
const PageView = () => {
  const { typeId, version } = useParams();
  const entry = findVersion(typeId, version);

  if (!entry) return <Navigate to="/main-page" replace />;

  const PageComponent = entry.Component;
  return (
    <Suspense
      fallback={
        <div className="h-full w-full flex items-center justify-center text-theme-text-light">
          Loading…
        </div>
      }
    >
      <PageComponent />
    </Suspense>
  );
};

const AppContent = () => {
  const navigate = useNavigate();
  const [showShutdown, setShowShutdown] = useState(false);
  const [showShutdownModal, setShowShutdownModal] = useState(false);

  // Alt+1–4 theme switching
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (!e.altKey) return;
      if (e.key === "1") document.documentElement.removeAttribute("data-theme");
      if (e.key === "2") document.documentElement.setAttribute("data-theme", "blue-dark");
      if (e.key === "3") document.documentElement.setAttribute("data-theme", "purple");
      if (e.key === "4") document.documentElement.setAttribute("data-theme", "dark-blue");
    };
    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, []);

  const handleShutdownClick = () => setShowShutdownModal(true);
  const handleShutdownConfirm = () => {
    setShowShutdownModal(false);
    setShowShutdown(true);
  };
  const handleShutdownCancel = () => setShowShutdownModal(false);
  const handleShutdownComplete = () => {
    setShowShutdown(false);
    navigate("/", { replace: true });
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-theme-bg flex flex-col">
      <Routes>
        {/* Landing */}
        <Route path="/" element={<LandingPage />} />

        {/* Library browser */}
        <Route
          path="/main-page"
          element={
            <ContentWrapper onShutdown={handleShutdownClick}>
              <MainPage />
            </ContentWrapper>
          }
        />

        {/* Dynamic page view — resolves any <Type>V<n> from the catalog */}
        <Route
          path="/view/:typeId/:version"
          element={
            <ContentWrapper onShutdown={handleShutdownClick}>
              <PageView />
            </ContentWrapper>
          }
        />

        {/* Settings (global shell utility — reached via the navbar gear) */}
        <Route
          path="/settings"
          element={
            <ContentWrapper onShutdown={handleShutdownClick}>
              <SettingsPage />
            </ContentWrapper>
          }
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ShutdownModal
        isOpen={showShutdownModal}
        onConfirm={handleShutdownConfirm}
        onCancel={handleShutdownCancel}
      />
      <ShutdownScreen isVisible={showShutdown} onComplete={handleShutdownComplete} />
    </div>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <ProcessorConnectionProvider>
        <CallProvider>
          <OrientationGate>
            <MemoryRouter initialEntries={["/"]}>
              <AppContent />
            </MemoryRouter>
          </OrientationGate>
        </CallProvider>
      </ProcessorConnectionProvider>
    </ErrorBoundary>
  );
}

export default App;
