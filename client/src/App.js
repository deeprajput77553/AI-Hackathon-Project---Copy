import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [topic, setTopic] = useState("");
  const [result, setResult] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  const [language, setLanguage] = useState("Python");
  const [codeInput, setCodeInput] = useState("");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);

  // --- Fetch history ---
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

  // --- Generate notes ---
  const generateNotes = async () => {
    if (!topic) return alert("Enter a topic first!");
    setLoading(true);

    const response = await fetch("http://localhost:5000/api/study", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, category }),
    });

    const data = await response.json();
    // Highlight headings in notes
    const styledNotes = data.result.replace(
      /^(.*?):/gm,
      '<span class="notes-heading">$1:</span>'
    );
    setResult(styledNotes);
    fetchHistory();
    setLoading(false);
  };

  // --- Download PDF ---
  const downloadPDF = async (pdfTopic = topic, pdfNotes = result) => {
    const response = await fetch("http://localhost:5000/api/study/pdf", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: pdfTopic, notes: pdfNotes }),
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

  // --- Load notes from history ---
  const handleHistoryClick = async (pastTopic) => {
    setTopic(pastTopic);
    setLoading(true);

    const response = await fetch("http://localhost:5000/api/study", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: pastTopic }),
    });

    const data = await response.json();
    const styledNotes = data.result.replace(
      /^(.*?):/gm,
      '<span class="notes-heading">$1:</span>'
    );
    setResult(styledNotes);
    setCodeSnippet("");
    setLoading(false);
  };

  // --- Delete history item ---
  const deleteHistoryItem = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/history/${id}`, {
        method: "DELETE",
      });
      fetchHistory();
    } catch (err) {
      console.log("Error deleting history:", err);
    }
  };

  // --- Generate code ---
  const generateCodeSnippet = async () => {
    const input = codeInput || topic;
    if (!input) return alert("Enter a topic or code input first!");
    setCodeLoading(true);

    const response = await fetch("http://localhost:5000/api/study/code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic: input, language }),
    });

    const data = await response.json();
    // Style code output: comments green, keywords blue
    let styledCode = data.code
      .replace(/(\/\/.*)/g, '<span class="code-comment">$1</span>')
      .replace(/(function|const|let|var|if|return|for|while|class|import)/g, '<span class="code-keyword">$1</span>');

    setCodeSnippet(styledCode);
    setCodeLoading(false);
  };

  // --- Filtered history ---
  const filteredHistory = history.filter(
    (item) =>
      item.topic.toLowerCase().includes(search.toLowerCase()) &&
      (filterCategory === "" || item.category.toLowerCase().includes(filterCategory.toLowerCase()))
  );

  return (
    <div className="app-container">
      <h1>AI Study Notes Generator</h1>

      {/* ----- Topic Input ----- */}
      <input
        placeholder="Enter Topic"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
      />
      <input
        placeholder="Enter Category"
        value={category}
        onChange={(e) => setCategory(e.target.value)}
      />

      <br />
      <button onClick={generateNotes} disabled={loading}>
        Generate Notes
      </button>
      {loading && <div className="loading-text">Generating Notes...</div>}

      {/* ----- Notes Output ----- */}
      {result && (
        <>
          <div className="notes-output" dangerouslySetInnerHTML={{ __html: result }}></div>
          <button onClick={() => downloadPDF()}>Download PDF</button>
        </>
      )}

      <hr />

      {/* ----- History Section ----- */}
      <div className="history-section">
        <h2>History</h2>
        <input
          placeholder="Search history..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          placeholder="Filter by category..."
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        />
        <ul className="history-list">
          {filteredHistory.length === 0 ? (
            <li style={{ color: "#999" }}>No history found</li>
          ) : (
            filteredHistory.map((item) => (
              <li key={item._id} className="history-item">
                <span
                  onClick={() => handleHistoryClick(item.topic)}
                  style={{ cursor: "pointer" }}
                >
                  <strong>{item.topic}</strong> [{item.category}]
                </span>
                <button
                  className="delete-btn"
                  onClick={() => deleteHistoryItem(item._id)}
                >
                  Delete
                </button>
              </li>
            ))
          )}
        </ul>
      </div>

      <hr />

      {/* ----- AI Code Generator ----- */}
      <div className="code-generator">
        <h2>AI Code Generator</h2>
        <input
          placeholder="Enter topic or description for code"
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value)}
        />
        <input
          placeholder="Enter Language"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
        />
        <button onClick={generateCodeSnippet} disabled={codeLoading}>
          Generate Code
        </button>
        {codeLoading && <div className="loading-text">Generating Code...</div>}

        {codeSnippet && (
          <div
            className="code-output"
            dangerouslySetInnerHTML={{ __html: codeSnippet }}
          ></div>
        )}
      </div>
    </div>
  );
}

export default App;