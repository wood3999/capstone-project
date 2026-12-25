function fen_numbers_to_spaces(fenString: string): string {
  let newFen = ""; 
  for (const char of fenString) {
    if (char > '0' && char < '9') {
      for (let i = 0; i < Number(char); i++) {
        newFen += " "; 
      }
    } else {
      newFen += char;
    }
  }
  return newFen;
}

function fen_spaces_to_numbers(fenString: string): string {
  let newFen = ""; 
  let spaceCounter = 0;
  for (const char of fenString) {
    if (char === " ") {
      spaceCounter += 1;
    } else {
      if (spaceCounter > 0) {
        newFen += String(spaceCounter); 
        spaceCounter = 0; 
      }
      newFen += char; 
    }
  }
  if (spaceCounter > 0) newFen += String(spaceCounter);
  return newFen;
}

// takes square and piece params as react-chessboard stores them
export function fen_replace(square: string, piece: string | null, fenString: string): string {
  let expanded_fen = fen_numbers_to_spaces(fenString);
  const row = 8 - Number(square[1]); 
  const col = square.charCodeAt(0) - "a".charCodeAt(0); 
  const replacementIndex = row * 9 + col; 

  let replacement = " ";

  if (piece) {
    replacement = (piece[0] === "b") ? piece[1].toLowerCase() : piece[1]; 
  }

  expanded_fen = expanded_fen.slice(0, replacementIndex) + replacement + expanded_fen.slice(replacementIndex + 1);
  return fen_spaces_to_numbers(expanded_fen);
}