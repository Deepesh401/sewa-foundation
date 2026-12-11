import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import '@mantine/core/styles.css';
import { MantineProvider, createTheme } from '@mantine/core';

const theme = createTheme({
    colors: {
        // 10-shade scale — Mantine requires exactly 10 shades
        forest: [
            "#e8f5ee", // 0 lightest
            "#c3e6d1",
            "#9dd6b3",
            "#6ec18e",
            "#3da96a",
            "#1f8f4e", // 5 mid
            "#186e3c", // 6
            "#135530", // 7 — main brand dark green
            "#0e3f24",
            "#082a18", // 9 darkest
        ],
    },
    primaryColor: "forest",
    primaryShade: 4,
});

createRoot(document.getElementById("root")).render(
    <StrictMode>
        <MantineProvider theme={theme}>
            <App />
        </MantineProvider>
    </StrictMode>
);
