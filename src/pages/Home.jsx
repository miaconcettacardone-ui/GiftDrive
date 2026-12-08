import { Hero, Partners, Progress, Timeline } from "./home/Overview.jsx";
import ToTop from "../components/ToTop.jsx";

// Old links like /#help (in emails already sent) go to the section's new page.
const MOVED = {
  help: "/get-involved.html#help", needs: "/get-involved.html#needs",
  "support-nemo": "/get-involved.html#support-nemo", sponsor: "/get-involved.html#sponsor",
  guidelines: "/shopping.html#guidelines", shop: "/shopping.html#shop",
  thanks: "/our-crew.html", "drive-bys": "/need-help.html",
};
if (typeof window !== "undefined") {
  const to = MOVED[window.location.hash.slice(1)];
  if (to) window.location.replace(to);
}

export default function Home() {
  return (
    <>
      <Hero />
      <Progress />
      <Partners />
      <Timeline />
      <ToTop />
    </>
  );
}
