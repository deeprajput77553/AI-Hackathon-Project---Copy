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

  const fetchHistory = async () => {
    const response = await fetch("http://localhost:5000/api/history");
    const data = await response.json();
    setHistory(data);
  };

  useEffect(() => {
    fetchHistory();
  }, []);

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

  const generateCodeSnippet = async () => {
    if (!topic) return alert("Enter a topic first!");
    setCodeLoading(true);

    const response = await fetch("http://localhost:5000/api/study/code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, language })
    });

    const data = await response.json();
    setCodeSnippet(data.code);
    setCodeLoading(false);
  };

  const filteredHistory = history.filter(item =>
    item.topic.toLowerCase().includes(search.toLowerCase()) &&
    (filterCategory === "" || item.category === filterCategory)
  );

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>AI Study Notes Generator</h1>

      <input
        placeholder="Enter Topic"
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
      />
      <br /><br />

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
          <button onClick={() => downloadPDF()}>
            Download PDF
          </button>
        </>
      )}

      <hr />

      <h2>AI Code Generator</h2>
      <select value={language} onChange={(e) => setLanguage(e.target.value)}>
        <option value="Python">Python</option>
        <option value="C">C</option>
        <option value="JavaScript">JavaScript</option>
        <option value="Java">Java</option>
      </select>

      <button onClick={generateCodeSnippet} disabled={codeLoading}>
        {codeLoading ? "Generating Code..." : "Generate Code"}
      </button>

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
