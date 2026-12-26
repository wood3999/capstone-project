function fenNumbersToSpaces(fenString: string): string {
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

function fenSpacesToNumbers(fenString: string): string {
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
// assumes fenString is a partial fen string, with only the part that covers piece placement
export function fenReplace(square: string, piece: string | null, fenString: string): string {
  let expanded_fen = fenNumbersToSpaces(fenString);
  const row = 8 - Number(square[1]); 
  const col = square.charCodeAt(0) - "a".charCodeAt(0); 
  const replacementIndex = row * 9 + col; 

  let replacement = " ";

  if (piece) {
    replacement = (piece[0] === "b") ? piece[1].toLowerCase() : piece[1]; 
  }

  expanded_fen = expanded_fen.slice(0, replacementIndex) + replacement + expanded_fen.slice(replacementIndex + 1);
  return fenSpacesToNumbers(expanded_fen);
}

export function rotateClockwise(fenString: string): string {
  let rotated_fen = ""; 
  fenString = fenNumbersToSpaces(fenString);

  for (let i = 0; i < 8; i++) {
    let temp = ""; 
    for (let j = 0; j < 8; j++) {
      temp += fenString.charAt((7 - j) * 9 + i); 
    }
    rotated_fen += temp + "/";
  }
  return fenSpacesToNumbers(rotated_fen);
}

function countInstances(fenString: string, piece: string): Number {
  let count = 0; 

  for (const char of fenString) {
    if (char === piece) count += 1; 
  }

  return count; 
}

/*
Checking for: 
  * Each side must have 1 king (checking for 0 or > 1)
  * More than 8 pawns per color
  * >2 knights/bishops/rooks (techinically doable, but very very rare. Most chess sets don't even have spare pieces for those types)
  * Both kings in check (probably won't cover this one here)
*/
export function checkForValidFen(fenString: string): string[] {
  let badSquares: string[] = new Array<string>();
  fenString = fenNumbersToSpaces(fenString);



  return badSquares;
}