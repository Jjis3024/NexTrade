import os
import uuid
from typing import List
from fastapi import APIRouter, File, UploadFile, HTTPException

router = APIRouter(
    prefix="/upload",
    tags=["Upload"]
)

UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/images")
async def upload_images(files: List[UploadFile] = File(...)):
    saved_urls = []
    
    for file in files:
        if not file.content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail=f"File {file.filename} is not an image")
            
        ext = os.path.splitext(file.filename)[1]
        if not ext:
            ext = ".jpg"
            
        filename = f"{uuid.uuid4()}{ext}"
        filepath = os.path.join(UPLOAD_DIR, filename)
        
        contents = await file.read()
        with open(filepath, "wb") as f:
            f.write(contents)
            
        saved_urls.append(f"/static/uploads/{filename}")
        
    return {"urls": saved_urls}
