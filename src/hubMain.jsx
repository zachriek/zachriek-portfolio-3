import React from "react";
import { createRoot } from "react-dom/client";
import "./styles/frame.css";
import "./styles/hub.css";
import { HubPage } from "./pages/HubPage.jsx";

createRoot(document.getElementById("root")).render(<HubPage />);
