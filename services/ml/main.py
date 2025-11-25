# services/ml/main.py

from fastapi import FastAPI
from sqlalchemy import create_engine, text

app = FastAPI()

# --- DATABASE CONFIGURATION ---
# We use the same connection string as the Node.js app.
# FORMAT: postgresql://user:password@host:port/database
DATABASE_URL = "postgresql://postgres:postgres@127.0.0.1:5432/cursor_social"

# Create the database engine (The connection manager)
engine = create_engine(DATABASE_URL)

@app.get("/")
def read_root():
    return {"service": "ML-Python", "status": "ready"}

# --- NEW ENDPOINT: GET USERS ---
@app.get("/users")
def get_users():
    """
    Connects directly to Postgres and fetches all user emails.
    This demonstrates how Python access the shared data.
    """
    try:
        # 1. Open a connection to the database
        with engine.connect() as connection:
            
            # 2. Execute Raw SQL
            # CRITICAL: We use quotes "User" because Prisma creates the table 
            # with a capital 'U', and Postgres is case-sensitive with quotes.
            result = connection.execute(text('SELECT email FROM "User"'))
            
            # 3. Process Results
            # Extract just the email string from each row
            users = [row[0] for row in result]
            
            return {"count": len(users), "users": users}
            
    except Exception as e:
        return {"error": str(e)}