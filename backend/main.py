from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
import shutil
import os
import spacy

from utils import extract_text_from_pdf


app = FastAPI()

# ---------------- CORS ----------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://192.168.31.124:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------- AI MODEL ----------------
model = SentenceTransformer("all-MiniLM-L6-v2")

# ---------------- NLP MODEL ----------------
nlp = spacy.load("en_core_web_sm")


# ---------------- HOME ----------------
@app.get("/")
def home():
    return {"message": "Resume Matcher API Running"}


# ---------------- SKILL EXTRACTION ----------------
def extract_keywords(text):
    doc = nlp(text.lower())
    keywords = set()

    for chunk in doc.noun_chunks:
        word = chunk.text.strip()

        # FILTERING NOISE WORDS 🚫
        if (
            len(word) > 2
            and word.isalpha()
            and word not in nlp.Defaults.stop_words
        ):
            keywords.add(word)

    return keywords


# ---------------- MATCH API ----------------
@app.post("/match")
async def match_resume(
    file: UploadFile = File(...),
    jd: str = Form(...)
):
    try:
        # ---------------- SAVE FILE ----------------
        file_path = f"temp_{file.filename}"
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        # ---------------- EXTRACT TEXT ----------------
        resume_text = extract_text_from_pdf(file_path)

        # ---------------- SEMANTIC SIMILARITY ----------------
        embeddings = model.encode([resume_text, jd])

        similarity = cosine_similarity(
            [embeddings[0]],
            [embeddings[1]]
        )[0][0]

        match_score = round(float(similarity) * 100, 2)

        # ---------------- KEYWORD EXTRACTION ----------------
        jd_keywords = extract_keywords(jd)
        resume_lower = resume_text.lower()

        matched_keywords = sorted([
            word for word in jd_keywords
            if word in resume_lower
        ])

        missing_keywords = sorted([
            word for word in jd_keywords
            if word not in resume_lower
        ])

        # ---------------- CLEANUP ----------------
        if os.path.exists(file_path):
            os.remove(file_path)

        # ---------------- RESPONSE ----------------
        return {
            "match_score": match_score,
            "matched_keywords": matched_keywords[:15],
            "missing_keywords": missing_keywords[:15]
        }

    except Exception as e:
        return {"error": str(e)}