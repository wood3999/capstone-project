import { useRef, useState, type ChangeEvent } from "react";
import { Chessboard, type SquareHandlerArgs} from 'react-chessboard';
import { fenReplace, rotateClockwise } from "./utils.ts"; 
import "./BoardUpload.css";

export default function ChessboardUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [fen, setFen] = useState<string | null>(null);
  const [castleRights, setCastleRights] = useState<string>(''); // REMEMBER: i'm defaulting to '' for no castling, but actual fen should default to '-'
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [squareStyles, setSquareStyles] = useState<Record<string, React.CSSProperties>>({});
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);

  function handleChange(e: ChangeEvent<HTMLInputElement>) {
    const uploadedFile = e.target.files?.[0]
    setFile(uploadedFile ?? null);
    if (resultUrl && uploadedFile) URL.revokeObjectURL(resultUrl);
    if (uploadedFile) setResultUrl(URL.createObjectURL(uploadedFile));
    setError(null);
  }

  // FIXME: the <input> still remembers the name of the file that was uploaded the next time the dialog is opened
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
      setCastleRights(data.castle_rights);

      console.log(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }


  const boardOptions = {
    position: fen ?? undefined, 
    allowDragging: false, 
    onSquareClick: (args: SquareHandlerArgs) => { 
      setSelectedSquare(args.square); 
      setSquareStyles({[args.square]: { backgroundColor: "rgba(220, 38, 38, 1)" }, }); 
    }, 
    squareStyles : squareStyles,
    allowDrawingArrows : false
  };

  const miniBoardOptions = {
    chessboardColumns: 7, 
    chessboardRows: 2, 
    allowDragging: false,  
    position: "1qkbnrp/1QKBNRP", 
    allowDrawingArrows: false, 
    onSquareClick: (args: SquareHandlerArgs) => { 
      if (fen && selectedSquare) setFen(fenReplace(selectedSquare, args.piece?.pieceType ?? null, fen));
      setSquareStyles({}); // todo: ideally the red would go away at the same time the piece is replaced. right now there is a small delay
      setSelectedSquare(null);
    },
  };

  //TODO: Write a claude skill for exaclty how I want it to edit my tsx files. 
  return (
    <>
      <button onClick={() => dialogRef.current?.showModal()}>Submit</button>
      <dialog
        className="upload-dialog"
        ref={dialogRef}
        aria-labelledby="uploadTitle"
      >
        <header className="upload-header">
          <h2 id="uploadTitle">Upload Chessboard</h2>
          <button
            type="button"
            className="close-button"
            onClick={resetEverything}
            aria-label="Close"
          >
            x
          </button>
        </header>

        <div className="stage">
          <div className="preview">
            {resultUrl ? (
              <img src={resultUrl} alt="Processed chessboard" />
            ) : (
              <p>Choose a photo of a chessboard to preview it here</p>
            )}
          </div>

          {submitted && !loading && (
            <div className="board-panel">
              <Chessboard options={boardOptions} />
            </div>
          )}
        </div>

        {error && (
          <p className="upload-error" role="alert">
            {error}
          </p>
        )}

        {!submitted || loading ? (
          <div className="upload-row">
            <input
              type="file"
              accept="image/*"
              aria-label="Chessboard image"
              onChange={handleChange}
            />
            <button
              type="button"
              className="submit-button"
              onClick={handleUpload}
              disabled={!file || loading || submitted}
            >
              {loading ? "Processing..." : "Submit"}
            </button>
          </div>
        ) : (
          <form className="review-form">
            <div className="settings">
              <fieldset className="option-group">
                <legend>Which player's turn is it?</legend>
                <div className="options">
                  <label className="option" htmlFor="white-option">
                    <input type="radio" id="white-option" name="player-turn" value="white" />
                    White
                  </label>
                  <label className="option" htmlFor="black-option">
                    <input type="radio" id="black-option" name="player-turn" value="black" />
                    Black
                  </label>
                </div>
              </fieldset>

              <fieldset className="option-group">
                <legend>Castling Rights</legend>
                <div className="options two-col">
                  <label className="option" htmlFor="white-kingside">
                    <input type="checkbox" id="white-kingside" name="castle-rights" value="K" checked={castleRights?.includes('K')} onChange={(e)=> e.target.checked ? setCastleRights(castleRights + 'K') : setCastleRights(castleRights?.replace('K', ''))}/>
                    White Kingside
                  </label>
                  <label className="option" htmlFor="white-queenside">
                    <input type="checkbox" id="white-queenside" name="castle-rights" value="Q" checked={castleRights?.includes('Q')} onChange={(e)=> e.target.checked ? setCastleRights(castleRights + 'Q') : setCastleRights(castleRights?.replace('Q', ''))}/>
                    White Queenside
                  </label>
                  <label className="option" htmlFor="black-kingside">
                    <input type="checkbox" id="black-kingside" name="castle-rights" value="k" checked={castleRights?.includes('k')} onChange={(e)=> e.target.checked ? setCastleRights(castleRights + 'k') : setCastleRights(castleRights?.replace('k', ''))}/>
                    Black Kingside
                  </label>
                  <label className="option" htmlFor="black-queenside">
                    <input type="checkbox" id="black-queenside" name="castle-rights" value="q" checked={castleRights?.includes('q')} onChange={(e)=> e.target.checked ? setCastleRights(castleRights + 'q') : setCastleRights(castleRights?.replace('q', ''))}/>
                    Black Queenside
                  </label>
                </div>
              </fieldset>
            </div>
          </form>
        )}
      <Chessboard options={miniBoardOptions} />
      <button onClick={() => { if (fen) setFen(rotateClockwise(fen)) }}>Rotate Clockwise</button>
      <button onClick={() => { if (fen) setFen(rotateClockwise(rotateClockwise(rotateClockwise(fen)))) }}>Rotate Counterclockwise</button>
      </dialog>
    </>
  );
}