from fastapi import FastAPI, File, HTTPException, UploadFile, Response, APIRouter
import base64
from pathlib import Path
import cv2 
import numpy as np
from notebooks import process_photo, generate_fen_pieces, create_piece_board, find_pieces, rule_out_castle_rights

app = FastAPI()

router = APIRouter(prefix="/api")

@app.get("/")
async def root(): 
  return {"message" : "Hello world!"}

@router.post("/upload-chessboard")
def uploadImage(file: UploadFile = File(...)):
  data = file.file.read()

  image = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_COLOR)
  if image is None: 
    raise HTTPException(400, "Not a valid image")

  image = process_photo(image, "test")
  model_output = find_pieces(image) # have the model option param if i change from cropped_100
  piece_board = create_piece_board(model_output)
  partial_fen = generate_fen_pieces(piece_board)
  print(partial_fen)
  estimated_castle_rights = rule_out_castle_rights(partial_fen)

  success, encoded_image = cv2.imencode(".jpg", image)
  if not success: 
    raise HTTPException(500, "Failed to encode image")

  return {
    "image" : base64.b64encode(encoded_image.tobytes()).decode("ascii"),
    "partial_fen" : partial_fen,
    "castle_rights" : estimated_castle_rights
  }

app.include_router(router) 