import { useEffect, useState, type ChangeEvent } from "react";

export default function ChessboardUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Free the result URL when it changes or the component unmounts
  useEffect(() => {
    return () => {
      if (resultUrl) URL.revokeObjectURL(resultUrl);
    };
  }, [resultUrl]);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    setFile(e.target.files?.[0] ?? null);
    setResultUrl(null);
    setError(null);
  }

  async function handleUpload() {
    if (!file) return;

    const form = new FormData();
    form.append("file", file); 

    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/upload-chessboard", {
        method: "POST",
        body: form,
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(
          typeof body.detail === "string"
            ? body.detail
            : `Upload failed (${res.status})`,
        );
      }
      const blob = await res.blob();
      setResultUrl(URL.createObjectURL(blob));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <input type="file" accept="image/*" onChange={handleChange} />
      <button onClick={handleUpload} disabled={!file || loading}>
        {loading ? "Processing..." : "Upload"}
      </button>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {resultUrl && (
        <img
          src={resultUrl}
          alt="Processed chessboard"
          style={{ maxWidth: "100%" }}
        />
      )}
    </div>
  );
}
