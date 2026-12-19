from fastapi import FastAPI, File, HTTPException, UploadFile, Response, APIRouter
from pathlib import Path
import cv2 
import numpy as np
from notebooks import process_photo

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

  success, encoded_image = cv2.imencode(".jpg", image)
  if not success: 
    raise HTTPException(500, "Failed to encode image")

  return Response(content=encoded_image.tobytes(), media_type="image/jpeg") 

app.include_router(router) 