from fastapi import FastAPI

app = FastAPI()

@app.get("/")
def read_root():
    return {"service": "ML-Python", "status": "ready"}