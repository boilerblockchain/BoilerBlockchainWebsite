import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import "normalize.css";

// Real weight files. Previously only 600 was loaded while the CSS asked for
// 800/900, so every heading was synthetically (badly) bolded by the browser.
// Latin subset only — the full imports pulled Cyrillic, Greek and Vietnamese
// across 29 woff2 files for a site with no non-Latin copy.
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/tomorrow/latin-400.css";
import "@fontsource/tomorrow/latin-500.css";
import "@fontsource/tomorrow/latin-600.css";
import "@fontsource/tomorrow/latin-700.css";

import App from "./App";
import ScrollToTop from "./components/ScrollToTop";
import Moved from "./components/Moved";

import Home from "./components/sections/Home";
import AboutPage from "./components/sections/AboutPage";
import Hackathons from "./components/sections/Hackathons";
import TeamsLanding from "./components/sections/TeamsLanding";
import DeveloperTeam from "./components/sections/DeveloperTeam";
import ResearchTeam from "./components/sections/ResearchTeam";
import OperationsTeam from "./components/sections/OperationsTeam";
import CoursesPage from "./components/sections/CoursesPage";
import PeopleTeam from "./components/sections/PeopleTeam";
import PartnersPage from "./components/sections/PartnersPage";
import ContactPage from "./components/sections/ContactPage";
import Challenges from "./components/sections/Challenges";
import Claim from "./components/sections/Claim";
import Ticket from "./components/sections/Ticket";
import Pickleball from "./components/sections/pickleball/Pickleball";
import PickleballAdmin from "./components/sections/pickleball/PickleballAdmin";
import NotFound from "./components/sections/NotFound";

const root = createRoot(document.getElementById("root"));

root.render(
  <BrowserRouter>
    <ScrollToTop />
    <Routes>
      {/* App is the shared shell: Navigation + <Outlet /> + Footer.
          Every route nests under it, so no page can ship without a navbar. */}
      <Route element={<App />}>
        <Route index element={<Moved><Home /></Moved>} />
        <Route path="about" element={<Moved to="about"><AboutPage /></Moved>} />

        <Route path="teams" element={<Moved to="home"><TeamsLanding /></Moved>} />
        <Route path="teams/developer" element={<Moved to="development"><DeveloperTeam /></Moved>} />
        <Route path="teams/research" element={<Moved to="defi"><ResearchTeam /></Moved>} />
        <Route path="teams/operations" element={<Moved to="operations"><OperationsTeam /></Moved>} />

        <Route path="courses" element={<CoursesPage />} />
        <Route path="courses/technical" element={<CoursesPage />} />

        <Route path="people/team" element={<Moved to="about"><PeopleTeam /></Moved>} />

        <Route path="partners" element={<Moved to="home"><PartnersPage /></Moved>} />
        <Route path="contact" element={<Moved to="join"><ContactPage /></Moved>} />
        <Route path="hackathons" element={<Hackathons />} />
        <Route path="challenges" element={<Challenges />} />
        <Route path="claim" element={<Claim />} />
        <Route path="ticket" element={<Ticket />} />
        <Route path="pickleball" element={<Pickleball />} />
        <Route path="pickleball/admin" element={<PickleballAdmin />} />

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  </BrowserRouter>,
);
