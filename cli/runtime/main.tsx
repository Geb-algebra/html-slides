import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { DeckApp } from "./DeckApp";
import "./base.css";
import "./viewer.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <DeckApp />
  </StrictMode>,
);
