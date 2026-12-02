from fastapi import FastAPI, HTTPException
from sqlalchemy import text

from .database import engine, test_connection

app = FastAPI(
    title="TalentFlow Analytics API",
    description="People Analytics and Data Science Platform",
    version="1.0.0"
)


# Endpoint principal
@app.get("/")
def home():
    return {
        "project": "TalentFlow Analytics",
        "status": "online",
        "version": "1.0.0"
    }


# Verificar conexión con MySQL
@app.get("/health")
def health():

    try:
        test_connection()

        return {
            "api": "online",
            "database": "connected"
        }

    except Exception:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed"
        )


# Total de candidatos
@app.get("/analytics/summary")
def get_summary():

    query = text("""
        SELECT
            COUNT(*) AS total_candidates,

            COUNT(
                CASE WHEN active = 1
                THEN 1 END
            ) AS active_candidates,

            COUNT(
                CASE WHEN id_status = 6
                THEN 1 END
            ) AS offered_candidates,

            COUNT(
                CASE WHEN registration_date >=
                NOW() - INTERVAL 7 DAY
                THEN 1 END
            ) AS new_candidates

        FROM candidate
    """)

    with engine.connect() as connection:
        result = connection.execute(query).mappings().one()

    total = result["total_candidates"]
    offered = result["offered_candidates"]

    return {
        "total_candidates": total,
        "active_candidates": result["active_candidates"],
        "new_candidates": result["new_candidates"],
        "offered_candidates": offered,
        "offered_percentage": round(
            offered / total * 100, 2
        ) if total > 0 else 0
    }
