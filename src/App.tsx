import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { TopNav } from "@/components/TopNav";
import Playground from "@/pages/Playground";
import Cheatsheet from "@/pages/Cheatsheet";

export default function App() {
  return (
    <Router>
      <div className="h-screen bg-zinc-950 text-zinc-100">
        <TopNav />
        <Routes>
          <Route path="/" element={<Playground />} />
          <Route path="/cheatsheet" element={<Cheatsheet />} />
        </Routes>
      </div>
    </Router>
  );
}
