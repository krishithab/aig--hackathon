import './index.css';
import Header, { BottomNav } from './components/Header';
import WelcomePage from './pages/WelcomePage';
import BodyMapPage from './pages/BodyMapPage';
import QuestionsPage from './pages/QuestionsPage';
import VitalsPage from './pages/VitalsPage';
import SummaryPage from './pages/SummaryPage';
import { useTriageStore } from './store/triageStore';

function App() {
  const currentStep = useTriageStore((s) => s.currentStep);

  const renderPage = () => {
    if (currentStep === 0) return <WelcomePage />;
    if (currentStep === 1) return <BodyMapPage />;
    if (currentStep >= 2 && currentStep <= 5) return <QuestionsPage />;
    if (currentStep === 6) return <VitalsPage />;
    return <SummaryPage />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-on-surface">
      <Header />
      {renderPage()}
      <BottomNav />
      <div className="ambient-glow" />
    </div>
  );
}

export default App;
