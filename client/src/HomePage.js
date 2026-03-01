import { useState, useEffect } from "react";
import { marked } from "marked";

function HomePage() {
  const [topic, setTopic] = useState("");
  const [category, setCategory] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  const [codeInput, setCodeInput] = useState("");
  const [language, setLanguage] = useState("");
  const [codeSnippet, setCodeSnippet] = useState("");
  const [codeLoading, setCodeLoading] = useState(false);

  // Fetch history
  const fetchHistory = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/history");
      const data = await res.json();
      setHistory(data);
    } catch (err) {
      console.log("Error fetching history:", err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  // Generate Study Notes
  const generateNotes = async () => {
    if (!topic) return alert("Enter a topic first!");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, category }),
      });
      const data = await res.json();
      setResult(data.result);
      fetchHistory();
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  // Download PDF
  const downloadPDF = async (pdfTopic = topic, pdfNotes = result) => {
    try {
      const res = await fetch("http://localhost:5000/api/study/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: pdfTopic, notes: pdfNotes }),
      });
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${pdfTopic}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (err) {
      console.log(err);
    }
  };

  // Handle history click
  const handleHistoryClick = async (pastTopic) => {
    setTopic(pastTopic);
    setLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/study", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: pastTopic }),
      });
      const data = await res.json();
      setResult(data.result);
      setCodeSnippet("");
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  // Delete history
  const deleteHistoryItem = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/history/${id}`, { method: "DELETE" });
      fetchHistory();
    } catch (err) {
      console.log(err);
    }
  };

  // Generate code snippet
  const generateCodeSnippet = async () => {
    const input = codeInput || topic;
    if (!input) return alert("Enter a topic or code input!");
    setCodeLoading(true);
    try {
      const res = await fetch("http://localhost:5000/api/study/code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: input, language }),
      });
      const data = await res.json();
      setCodeSnippet(data.code);
    } catch (err) {
      console.log(err);
    } finally {
      setCodeLoading(false);
    }
  };

  // Filter history
  const filteredHistory = history.filter(
    (item) =>
      item.topic.toLowerCase().includes(search.toLowerCase()) &&
      (filterCategory === "" || item.category.toLowerCase().includes(filterCategory.toLowerCase()))
  );

  const styledNotes = marked(result);

  return (
    <div className="app-container">
      <h1>AI Study Notes Generator</h1>

      {/* Topic & Category */}
      <input placeholder="Enter topic" value={topic} onChange={(e) => setTopic(e.target.value)} />
      <input placeholder="Enter category" value={category} onChange={(e) => setCategory(e.target.value)} />
      <br />
      <button onClick={generateNotes} disabled={loading}>Generate Notes</button>
      {loading && <div className="loading-text">Generating Notes...</div>}

      {/* Notes */}
      {result && (
        <>
          <div className="notes-output" dangerouslySetInnerHTML={{ __html: styledNotes }}></div>
          <button onClick={() => downloadPDF()}>Download PDF</button>
        </>
      )}

      <hr />

      {/* History */}
      <h2>History</h2>
      <input placeholder="Search history..." value={search} onChange={(e) => setSearch(e.target.value)} />
      <input placeholder="Filter by category..." value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} />

      <ul className="history-list">
        {filteredHistory.map((item) => (
          <li key={item._id} className="history-item">
            <span style={{ cursor: "pointer" }} onClick={() => handleHistoryClick(item.topic)}>
              <strong>{item.topic}</strong> [{item.category}]
            </span>
            <button className="delete-btn" onClick={() => deleteHistoryItem(item._id)}>Delete</button>
          </li>
        ))}
      </ul>

      <hr />

      {/* Code Generator */}
      <h2>AI Code Generator</h2>
      <input placeholder="Enter topic or description for code" value={codeInput} onChange={(e) => setCodeInput(e.target.value)} />
      <input placeholder="Enter language" value={language} onChange={(e) => setLanguage(e.target.value)} />
      <br />
      <button onClick={generateCodeSnippet} disabled={codeLoading}>Generate Code</button>
      {codeLoading && <div className="loading-text">Generating Code...</div>}
      {codeSnippet && <div className="code-output" dangerouslySetInnerHTML={{ __html: codeSnippet }}></div>}
    </div>
  );
}

export default HomePage;