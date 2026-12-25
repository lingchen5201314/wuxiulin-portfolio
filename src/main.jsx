import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/kaushan-script/400.css";
import "@fontsource/allura/400.css";
import App from "./App";
import { installMediaGuard } from "./lib/mediaGuard";
import "./styles/base.css";

installMediaGuard();

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
