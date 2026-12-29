import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import "@/index.css";

const ROOT_ELEMENT_ID = "root";

createRoot(document.getElementById(ROOT_ELEMENT_ID)!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
