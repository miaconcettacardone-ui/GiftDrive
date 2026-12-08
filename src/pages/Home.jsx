import { useEffect } from "react";
import { useSite } from "../data/SiteContext.jsx";
import { Guidelines, Hero, Partners, Progress, Shop, Timeline } from "./home/Overview.jsx";
import Needs from "./home/Needs.jsx";
import GetInvolved from "./home/GetInvolved.jsx";
import DriveBys from "./home/DriveBys.jsx";
import Thanks from "./home/Thanks.jsx";
import JumpBar, { ToTop } from "../components/JumpBar.jsx";

export default function Home() {
  const { loading } = useSite();
  // Links like /#help from other pages: jump there once the page has drawn.
  useEffect(() => {
    if (loading || !window.location.hash) return;
    const el = document.getElementById(window.location.hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView({ block: "start" }), 50);
  }, [loading]);
  return (
    <>
      <Hero />
      <JumpBar />
      <Progress />
      <Needs />
      <GetInvolved />
      <Partners />
      <Timeline />
      <Guidelines />
      <Shop />
      <Thanks />
      <DriveBys />
      <ToTop />
    </>
  );
}
