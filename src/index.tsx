import { lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { OwnerSession } from "./app/Session";
import { useKeyboardViewport } from "./app/keyboard";
import "./keyboard.css";
import { Boundary } from "./app/Boundary";
import "./style.css";
import "./phone-controls.css";

// Defer the registry, record store and tools until the session gate opens.
const Workspace = lazy(() => import("./Workspace"));
function App() {
  useKeyboardViewport();
  return (
    <Boundary>
      <OwnerSession>
        <Suspense fallback={<main role="status">Opening workspace…</main>}>
          <Workspace />
        </Suspense>
      </OwnerSession>
    </Boundary>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
