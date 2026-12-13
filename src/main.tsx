import React from "react";
import ReactDOM from "react-dom/client";
import "./index.css";
import { AssetoraProvider } from "./providers";
import { LenisProvider } from "./lib/lenis";
import App from "./App";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <LenisProvider>
      <AssetoraProvider>
        <App />
      </AssetoraProvider>
    </LenisProvider>
  </React.StrictMode>,
);