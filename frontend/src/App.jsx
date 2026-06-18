import { BrowserRouter, Route, Routes } from "react-router-dom";
import { UpdateProvider } from "./lib/UpdateContext.jsx";
import AppShell from "./components/layout/AppShell.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Upload from "./pages/Upload.jsx";
import Graph from "./pages/Graph.jsx";
import Flowchart from "./pages/Flowchart.jsx";
import Chat from "./pages/Chat.jsx";
import BlastRadius from "./pages/BlastRadius.jsx";
import Landing from "./pages/Landing.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <UpdateProvider>
        <AppShell>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/graph" element={<Graph />} />
            <Route path="/flowchart" element={<Flowchart />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/blast-radius" element={<BlastRadius />} />
          </Routes>
        </AppShell>
      </UpdateProvider>
    </BrowserRouter>
  );
}
