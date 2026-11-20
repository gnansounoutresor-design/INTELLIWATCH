from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from app.search import (
    SearchLimitError,
    SearchProviderError,
    SearchRequest,
    SearchResponse,
    run_live_search,
    search_configuration,
)

app = FastAPI(title="INTELLIWATCH API", version="0.4.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"] ,
)

class NewsItem(BaseModel):
    id: str
    title: str
    summary: str
    category: str
    location: str
    start_date: str
    end_date: str
    source_name: str
    source_url: str
    source_note: str
# Fiche éditoriale vérifiée dans le programme officiel de l’Institut français du Bénin.
BENIN_NEWS = [
    NewsItem(
        id="benin-digital-innovation-week-2026",
        title="Le Village de l’Innovation ouvre pendant la Benin Digital & Innovation Week",
        summary=(
            "À Cotonou, l’Institut français du Bénin participe au Village de l’Innovation "
            "du 18 au 20 novembre. Le programme annonce des expériences autour du patrimoine "
            "et des ateliers de création numérique pour les jeunes."
        ),
        category="Innovation · Événement",
        location="Cotonou, Bénin",
        start_date="2026-11-18",
        end_date="2026-11-20",
        source_name="Institut français du Bénin",
        source_url="https://if-benin.com/wp-content/uploads/2026/10/Programme-IFB-NOV-DEC.pdf",
        source_note="Programme officiel novembre–décembre 2026, rubrique du 18 au 20 novembre.",
    ),
]


@app.get("/health")
def health_check() -> dict[str, str]:
    return {"status": "ok", "service": "intelliwatch-api"}

@app.get("/search/status")
def search_status() -> dict[str, bool | str]:
    return search_configuration()

@app.post("/search", response_model=SearchResponse)
def live_search(request: SearchRequest) -> SearchResponse:
    try:
        return run_live_search(request)
    except SearchLimitError as error:
        raise HTTPException(status_code=429, detail=str(error)) from error
    except SearchProviderError as error:
        raise HTTPException(status_code=error.status_code, detail=str(error)) from error

@app.get("/news", response_model=list[NewsItem])
def list_news() -> list[NewsItem]:
    return BENIN_NEWS
