import { useState, useEffect } from "react";

function App() {
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  const [language, setLanguage] = useState("Python");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);
  const [codeInput, setCodeInput] = useState(""); // New input for code generation

  // Fetch history from backend
  const fetchHistory = async () => {
    try {
      const response = await fetch("http://localhost:5000/api/history");
      const data = await response.json();
      setHistory(data);
    } catch (err) {
      console.log("Error fetching history:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Generate study notes
  const generateNotes = async () => {
    if (!topic) return alert("Enter a topic first!");
    setLoading(true);

    const response = await fetch("http://localhost:5000/api/study", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, category })
    });

    const data = await response.json();
    setResult(data.result);
    fetchHistory();
    setLoading(false);
  };

  // Download PDF
  const downloadPDF = async (pdfTopic = topic, pdfNotes = result) => {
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
  };

  // Load notes from history
  const handleHistoryClick = async (pastTopic) => {
    setTopic(pastTopic);
    setLoading(true);

    const response = await fetch("http://localhost:5000/api/study", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: pastTopic })
    });

    const data = await response.json();
    setResult(data.result);
    setCodeSnippet("");
    setLoading(false);
  };

  // Delete a history item
  const deleteHistoryItem = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/history/${id}`, {
        method: "DELETE"
      });
      fetchHistory(); // Refresh after deletion
    } catch (err) {
      console.log("Error deleting history:", err);
    }
  };

  // Generate code snippet
  const generateCodeSnippet = async () => {
    const input = codeInput || topic; // Use codeInput if provided
    if (!input) return alert("Enter a topic or code input first!");
    setCodeLoading(true);

    const response = await fetch("http://localhost:5000/api/study/code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: input, language })
    });

    const data = await response.json();
    setCodeSnippet(data.code);
    setCodeLoading(false);
  };

  // Filter history
  const filteredHistory = history.filter(item =>
    item.topic.toLowerCase().includes(search.toLowerCase()) &&
    (filterCategory === "" || item.category === filterCategory)
  );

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

      {/* Category Select */}
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="">Select Category</option>
        <option value="Programming">Programming</option>
        <option value="Math">Math</option>
        <option value="Science">Science</option>
        <option value="Language">Language</option>
      </select>
      <br /><br />

      {/* Generate Notes */}
      <button onClick={generateNotes} disabled={loading}>
        {loading ? "Generating Notes..." : "Generate Notes"}
      </button>
      <br /><br />

      {/* Notes Output */}
      {result && (
        <>
          <pre style={{
            textAlign: "left",
            margin: "0 auto",
            maxWidth: "600px",
            background: "#f9f9f9",
            padding: "10px"
          }}>
            {result}
          </pre>
          <button onClick={() => downloadPDF()}>Download PDF</button>
        </>
      )}

      <hr />

      {/* History Section */}
      <h2>History</h2>

      <input
        placeholder="Search history..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <select
        value={filterCategory}
        onChange={(e) => setFilterCategory(e.target.value)}
      >
        <option value="">All Categories</option>
        <option value="Programming">Programming</option>
        <option value="Math">Math</option>
        <option value="Science">Science</option>
        <option value="Language">Language</option>
      </select>

      <ul style={{ listStyle: "none", padding: 0, maxWidth: "600px", margin: "20px auto" }}>
        {filteredHistory.map((item) => (
          <li
            key={item._id}
            style={{
              background: "#f0f0f0",
              marginBottom: "10px",
              padding: "10px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            <span
              style={{ cursor: "pointer" }}
              onClick={() => handleHistoryClick(item.topic)}
            >
              <strong>{item.topic}</strong> [{item.category}]
            </span>
            <button
              style={{ background: "red", color: "#fff", border: "none", padding: "5px 10px", cursor: "pointer" }}
              onClick={() => deleteHistoryItem(item._id)}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      <hr />

      {/* AI Code Generator */}
      <h2>AI Code Generator</h2>

      {/* New code input */}
      <input
        placeholder="Enter topic or description for code"
        value={codeInput}
        onChange={(e) => setCodeInput(e.target.value)}
        style={{ width: "300px", marginRight: "10px" }}
      />

      <select value={language} onChange={(e) => setLanguage(e.target.value)}>
        <option value="Python">Python</option>
        <option value="C">C</option>
        <option value="JavaScript">JavaScript</option>
        <option value="Java">Java</option>
      </select>

      <button onClick={generateCodeSnippet} disabled={codeLoading}>
        {codeLoading ? "Generating Code..." : "Generate Code"}
      </button>

      {/* Code Output */}
      {codeSnippet && (
        <pre style={{
          textAlign: "left",
          margin: "20px auto",
          maxWidth: "600px",
          background: "#f1f1f1",
          padding: "10px"
        }}>
          {codeSnippet}
        </pre>
      )}
    </div>
  );
}

export default App;