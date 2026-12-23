import { useRef, useState, type ChangeEvent } from "react";
import "./BoardUpload.css";

export default function ChessboardUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [fen, setFen] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const uploadedFile = e.target.files?.[0]
    setFile(uploadedFile ?? null);
    if (resultUrl && uploadedFile) URL.revokeObjectURL(resultUrl);
    if (uploadedFile) setResultUrl(URL.createObjectURL(uploadedFile));
    setError(null);
  }

  function resetEverything() {
    if (resultUrl) URL.revokeObjectURL(resultUrl);
    setResultUrl(null);
    setLoading(false);
    setError(null);
    setSubmitted(false);
    setFen(null);
    setFile(null);
    dialogRef.current?.close();
  }

  async function handleUpload() {
    if (!file) return;
    const form = new FormData();
    form.append("file", file); 

    setSubmitted(true); 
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
      const data = await res.json();
      //TODO: stagger the json delivery so the image processing is faster 
      setResultUrl(`data:image/jpeg;base64,${data.image}`);
      setFen(data.partial_fen);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }


  return (
    <>
      <button onClick={() => dialogRef.current?.showModal()}>Submit</button>
      <dialog
        className="upload-dialog"
        ref={dialogRef}
        aria-labelledby="uploadTitle"
      >
        <header className="upload-header">
          <h2 id="uploadTitle">Upload chessboard</h2>
          <button
            type="button"
            className="close-button"
            onClick={resetEverything}
            aria-label="Close"
          >
            x
          </button>
        </header>

        <div className="preview">
          {resultUrl ? (
            <img src={resultUrl} alt="Processed chessboard" />
          ) : (
            <p>Choose a photo of a chessboard to preview it here</p>
          )}
        </div>

        {error && (
          <p className="upload-error" role="alert">
            {error}
          </p>
        )}

        <div className="upload-row">
          {!submitted || loading ? (
          <>
            <input
              type="file"
              accept="image/*"
              aria-label="Chessboard image"
              onChange={handleChange}/>
            <button
              type="button"
              className="submit-button"
              onClick={handleUpload}
              disabled={!file || loading || submitted}
            >
              {loading ? "Processing..." : "Submit"}
            </button>
          </>
          ) : (
          <form>
            <fieldset>
              <legend>Which player's turn is it?</legend>
              <div>
                <input type="radio" id="white-option" name="player-turn" value="white"/>
                <label htmlFor="white-option">White</label>
                <input type="radio" id="black-option" name="player-turn" value="black"/>
                <label htmlFor="black-option">Black</label>
              </div>
              
            </fieldset>
          </form>
          )}

        </div>
      </dialog>
    </>
  );
}
