import { db } from "../db/index.ts";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <h1>思而行</h1>
    <p>{db}</p>
  </StrictMode>,
);
