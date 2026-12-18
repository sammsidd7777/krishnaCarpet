import { Outlet } from 'react-router';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { CarpetAssistant } from '../components/CarpetAssistant';
import { FloatingContact } from '../components/FloatingContact';
import { FloatingLocation } from '../components/FloatingLocation';
import { HeroSliderProvider } from '../components/HeroSliderContext';
import { FirstVisitIntro } from '../components/FirstVisitIntro';
import { VisitorTracker } from '../components/VisitorTracker';
import { LeadPopupModal } from '../components/LeadPopupModal';
import { MeasurementRequestModal } from '../components/MeasurementRequestModal';

export function RootLayout() {
  return (
    <HeroSliderProvider>
      <FirstVisitIntro>
        <div className="app-shell editorial-site">
          <VisitorTracker />
          <Navbar />
          <Outlet />
          <Footer />
          <CarpetAssistant />
          <FloatingContact />
          <FloatingLocation />
          <LeadPopupModal />
          <MeasurementRequestModal />
        </div>
      </FirstVisitIntro>
    </HeroSliderProvider>
  );
}
