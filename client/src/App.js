import { useState, useEffect } from "react";

function App() {
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  // New states for code generator
  const [language, setLanguage] = useState("Python");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);

  // ---------------- Fetch History ----------------
  const fetchHistory = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/history");
      const data = await response.json();
      setHistory(data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // ---------------- Generate Notes ----------------
  const generateNotes = async () => {
    if (!topic) return alert("Enter a topic first!");
    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, category })
      });
      const data = await response.json();
      setResult(data.result);
      fetchHistory(); 
    } catch (err) {
      console.log(err);
      alert("Error generating notes");
    }
    setLoading(false);
  };

  // ---------------- Download PDF ----------------
  const downloadPDF = async (pdfTopic = topic, pdfNotes = result) => {
    if (!pdfNotes) return alert("No notes to download!");
    try {
      const response = await fetch("http://localhost:5000/api/study/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: pdfTopic, notes: pdfNotes })
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${pdfTopic}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.log(err);
      alert("Error downloading PDF");
    }
  };

  // ---------------- Click History Item ----------------
  const handleHistoryClick = async (pastTopic) => {
    setTopic(pastTopic); 
    setLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: pastTopic })
      });
      const data = await response.json();
      setResult(data.result);
      setCodeSnippet(""); // reset code snippet
    } catch (err) {
      console.log(err);
      alert("Error regenerating notes");
    }
    setLoading(false);
  };

  // ---------------- Generate Code Snippet ----------------
  const generateCodeSnippet = async () => {
    if (!topic) return alert("Enter a topic first!");
    setCodeLoading(true);
    try {
      const response = await fetch("http://localhost:5000/api/study/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, language })
      });
      const data = await response.json();
      setCodeSnippet(data.code);
    } catch (err) {
      console.log(err);
      alert("Error generating code snippet");
    }
    setCodeLoading(false);
  };

  // ---------------- Filtered History ----------------
  const filteredHistory = history.filter(item =>
    item.topic.toLowerCase().includes(search.toLowerCase()) &&
    (filterCategory === "" || item.category === filterCategory)
  );

  // ---------------- JSX ----------------
  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>AI Study Notes Generator</h1>

      {/* Topic Input */}
      <input
        placeholder="Enter Topic"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
      />
      <br /><br />

      {/* Category for Notes */}
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">Select Category</option>
        <option value="Programming">Programming</option>
        <option value="Math">Math</option>
        <option value="Science">Science</option>
        <option value="Language">Language</option>
      </select>

      <br /><br />
      <button onClick={generateNotes} disabled={loading}>
        {loading ? "Generating Notes..." : "Generate Notes"}
      </button>

      <br /><br />

      {/* Notes Output */}
      {result && (
        <>
          <pre
            style={{
              textAlign: "left",
              margin: "0 auto",
              maxWidth: "600px",
              background: "#f9f9f9",
              padding: "10px",
              borderRadius: "5px"
            }}
          >
            {result}
          </pre>
          <button onClick={() => downloadPDF()} style={{ marginTop: "10px" }}>
            Download PDF
          </button>
        </>
      )}

      <hr style={{ margin: "30px 0" }} />

      {/* Code Snippet Generator */}
      <h2>AI Code Generator</h2>
      <select value={language} onChange={(e) => setLanguage(e.target.value)}>
        <option value="Python">Python</option>
        <option value="C">C</option>
        <option value="JavaScript">JavaScript</option>
        <option value="Java">Java</option>
      </select>
      <button onClick={generateCodeSnippet} disabled={codeLoading} style={{ marginLeft: "10px" }}>
        {codeLoading ? "Generating Code..." : "Generate Code"}
      </button>

      {codeSnippet && (
        <pre
          style={{
            textAlign: "left",
            margin: "20px auto",
            maxWidth: "600px",
            background: "#f1f1f1",
            padding: "10px",
            borderRadius: "5px"
          }}
        >
          {codeSnippet}
        </pre>
      )}

      <hr style={{ margin: "30px 0" }} />

      {/* History Search + Filter */}
      <h2>History</h2>
      <input
        placeholder="Search history..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginRight: "10px" }}
      />
      <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
        <option value="">All Categories</option>
        <option value="Programming">Programming</option>
        <option value="Math">Math</option>
        <option value="Science">Science</option>
        <option value="Language">Language</option>
      </select>

      <ul style={{ listStyle: "none", padding: 0, marginTop: "20px" }}>
        {filteredHistory.map((item) => (
          <li
            key={item._id}
            style={{
              marginBottom: "10px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: "10px",
              cursor: "pointer"
            }}
          >
            <span onClick={() => handleHistoryClick(item.topic)}>
              <strong>{item.topic}</strong> ({item.category}) — 
              {new Date(item.createdAt).toLocaleString()}
            </span>
            <button onClick={() => downloadPDF(item.topic, item.notes)}>
              Download PDF
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
