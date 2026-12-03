import { createRoot } from "react-dom/client";
import { SiteProvider } from "../data/SiteContext.jsx";
import Page from "../pages/Packing.jsx";
import "../packing.css";

createRoot(document.getElementById("root")).render(
  <SiteProvider>
    <Page />
  </SiteProvider>
);
