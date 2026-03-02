import { BrowserRouter as Router, Routes, Route, Link } from "react-router-dom";
import HomePage from "./HomePage";
import SourcesPage from "./SourcesPage";
import "./App.css";

function App() {
  return (
    <Router>
      {/* ----- Navigation ----- */}
      <nav style={{ padding: "10px", background: "#111", color: "#fff" }}>
        <Link to="/" style={{ marginRight: "10px", color: "#0ff" }}>Home</Link>
        <Link to="/sources" style={{ color: "#0ff" }}>External Sources</Link>
      </nav>

      {/* ----- Routes ----- */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/sources" element={<SourcesPage />} />
      </Routes>
    </Router>
  );
}

export default App;