import { createRoot } from "react-dom/client";
import { SiteProvider } from "../data/SiteContext.jsx";
import Layout from "../components/Layout.jsx";
import { GetInvolvedPage as Page } from "../pages/Pages.jsx";
import "../styles.css";

createRoot(document.getElementById("root")).render(
  <SiteProvider>
    <Layout>
      <Page />
    </Layout>
  </SiteProvider>
);
