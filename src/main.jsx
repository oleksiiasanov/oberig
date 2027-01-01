import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "@fontsource/montserrat/400.css";
import "@fontsource/montserrat/500.css";
import "@fontsource/montserrat/600.css";
import "@fontsource/montserrat/700.css";
import "@fontsource/montserrat/800.css";
import "./styles.css";
import "./styles/tokens.css";
import "./styles/site.css";
import "./styles/home.css";
import "./styles/shop.css";
import "./styles/product.css";
import "./styles/checkout.css";
import "./styles/info.css";
import "./styles/manual.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
