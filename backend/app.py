
import json
import os
import sqlite3
from pathlib import Path

from flask import Flask, jsonify, request, session
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv
from google import genai
from pypdf import PdfReader

# Load environment variables
BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

app = Flask(__name__)

app.config["SECRET_KEY"] = os.getenv(
    "FLASK_SECRET_KEY",
    "herpath-dev-secret-change-this"
)

is_production = os.getenv("COOKIE_SECURE", "false").lower() == "true"

app.config["SESSION_COOKIE_SAMESITE"] = "None" if is_production else "Lax"
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SECURE"] = is_production

CORS(
    app,
    supports_credentials=True,
    origins=[
        "http://127.0.0.1:5501",
        "http://localhost:5501",
        "https://herpath-ai-six.vercel.app/"
    ]
)

# Database
DATABASE = BASE_DIR / "herpath.db"


def get_db():
    connection = sqlite3.connect(DATABASE)
    connection.row_factory = sqlite3.Row
    return connection



def init_db():
    with get_db() as db:

        # Users table
        db.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                fullname TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                education TEXT NOT NULL
            )
        """)

        # User profiles table
        db.execute("""
            CREATE TABLE IF NOT EXISTS profiles (
                user_id INTEGER PRIMARY KEY,
                age TEXT,
                university TEXT,
                degree TEXT,
                semester TEXT,
                cgpa TEXT,
                career_interest TEXT,
                skills TEXT,
                career_goal TEXT,
                FOREIGN KEY (user_id) REFERENCES users(id)
                    ON DELETE CASCADE
            )
        """)


def public_user(user):
    return {
        "id": user["id"],
        "fullname": user["fullname"],
        "email": user["email"],
        "education": user["education"]
    }


# Homepage / backend status
@app.route("/")
def home():
    return jsonify({
        "message": "Welcome to HerPath AI Backend!",
        "status": "Backend is running successfully"
    })


# REGISTER
@app.route("/api/register", methods=["POST"])
def register():

    data = request.get_json(silent=True) or {}

    fullname = data.get("fullname", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    education = data.get("education", "").strip()

    if not fullname or not email or not password or not education:
        return jsonify({
            "status": "error",
            "message": "Please fill in all fields."
        }), 400

    if len(password) < 8:
        return jsonify({
            "status": "error",
            "message": "Password must contain at least 8 characters."
        }), 400

    hashed_password = generate_password_hash(password)

    try:
        with get_db() as db:
            cursor = db.execute("""
                INSERT INTO users (fullname, email, password, education)
                VALUES (?, ?, ?, ?)
            """, (fullname, email, hashed_password, education))

            user = db.execute(
                "SELECT * FROM users WHERE id = ?",
                (cursor.lastrowid,)
            ).fetchone()
            print("DATABASE LOCATION:", DATABASE)
            print("USER FOUND:", bool(user))

        if user:
             print("PASSWORD HASH FORMAT:", user["password"][:20])

        session.clear()
        session["user_id"] = user["id"]

        return jsonify({
            "status": "success",
            "message": "Account created successfully!",
            "user": public_user(user)
        }), 201

    except sqlite3.IntegrityError:
        return jsonify({
            "status": "error",
            "message": "This email is already registered. Please log in."
        }), 409


# LOGIN
@app.route("/api/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "status": "error",
            "message": "Please enter your email and password."
        }), 400

    with get_db() as db:
        user = db.execute(
            "SELECT * FROM users WHERE email = ?",
            (email,)
        ).fetchone()

    if not user or not check_password_hash(user["password"], password):
        return jsonify({
            "status": "error",
            "message": "Invalid email or password."
        }), 401

    session.clear()
    session["user_id"] = user["id"]

    return jsonify({
        "status": "success",
        "message": "Login successful!",
        "user": public_user(user)
    })


# CHECK CURRENT SESSION
@app.route("/api/me", methods=["GET"])
def current_user():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "status": "error",
            "message": "Please log in."
        }), 401

    with get_db() as db:
        user = db.execute(
            "SELECT * FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

    if not user:
        session.clear()
        return jsonify({
            "status": "error",
            "message": "User account not found."
        }), 401

    return jsonify({
        "status": "success",
        "user": public_user(user)
    })


# LOGOUT
@app.route("/api/logout", methods=["POST"])
def logout():

    session.clear()

    return jsonify({
        "status": "success",
        "message": "Logged out successfully."
    })

# =========================================
# USER PROFILE API
# =========================================

# GET PROFILE
@app.route("/api/profile", methods=["GET"])
def get_profile():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "status": "error",
            "message": "Please log in."
        }), 401

    with get_db() as db:

        profile = db.execute(
            "SELECT * FROM profiles WHERE user_id = ?",
            (user_id,)
        ).fetchone()

        user = db.execute(
            "SELECT fullname, email FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()

    if not user:
        return jsonify({
            "status": "error",
            "message": "User not found."
        }), 404

    profile_data = dict(profile) if profile else {}

    return jsonify({
        "status": "success",
        "profile": {
            "fullName": user["fullname"],
            "email": user["email"],
            "age": profile_data.get("age", ""),
            "university": profile_data.get("university", ""),
            "degree": profile_data.get("degree", ""),
            "semester": profile_data.get("semester", ""),
            "cgpa": profile_data.get("cgpa", ""),
            "careerInterest": profile_data.get("career_interest", ""),
            "skills": profile_data.get("skills", ""),
            "careerGoal": profile_data.get("career_goal", "")
        }
    })


# SAVE PROFILE
@app.route("/api/profile", methods=["POST"])
def save_profile():

    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "status": "error",
            "message": "Please log in."
        }), 401

    data = request.get_json(silent=True) or {}

    fields = [
        "age",
        "university",
        "degree",
        "semester",
        "cgpa",
        "careerInterest",
        "skills",
        "careerGoal"
    ]

    profile = {}

    for field in fields:
        value = data.get(field, "")
        profile[field] = str(value).strip() if value is not None else ""

    with get_db() as db:

        db.execute("""
            INSERT INTO profiles (
                user_id, age, university, degree, semester,
                cgpa, career_interest, skills, career_goal
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)

            ON CONFLICT(user_id) DO UPDATE SET
                age = excluded.age,
                university = excluded.university,
                degree = excluded.degree,
                semester = excluded.semester,
                cgpa = excluded.cgpa,
                career_interest = excluded.career_interest,
                skills = excluded.skills,
                career_goal = excluded.career_goal
        """, (
            user_id,
            profile["age"],
            profile["university"],
            profile["degree"],
            profile["semester"],
            profile["cgpa"],
            profile["careerInterest"],
            profile["skills"],
            profile["careerGoal"]
        ))

    return jsonify({
        "status": "success",
        "message": "Profile saved successfully!"
    })


# AI CAREER RECOMMENDATIONS
@app.route("/api/recommendations", methods=["POST"])
def recommendations():

    try:
        data = request.get_json(silent=True)

        if not data:
            return jsonify({
                "error": "Please provide assessment information"
            }), 400

        skills = data.get("skills", "")
        interests = data.get("interests", "")
        education = data.get("education", "")
        goals = data.get("goals", "")

        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            return jsonify({
                "error": "Gemini API key is missing"
            }), 500

        client = genai.Client(api_key=api_key)

        prompt = f"""
        You are HerPath AI, a professional career guidance assistant
        designed to help women build careers in technology.

        USER INFORMATION:

        Skills: {skills}
        Interests: {interests}
        Education: {education}
        Career Goals: {goals}

        Return ONLY valid JSON. Do not use Markdown or code fences.

        Follow this exact structure:

        {{
            "career_recommendations": [
                {{
                    "title": "Career name",
                    "focus": "What this career involves",
                    "why_match": "Why this career suits the user"
                }}
            ],
            "skills_to_develop": {{
                "technical": ["Skill 1", "Skill 2"],
                "soft": ["Skill 1", "Skill 2"]
            }},
            "learning_roadmap": [
                {{
                    "phase": "Phase 1: Foundation",
                    "duration": "1-2 months",
                    "steps": ["Step 1", "Step 2"]
                }}
            ],
            "encouragement": "A short encouraging message"
        }}

        Requirements:
        - Recommend exactly three suitable careers.
        - Personalize recommendations.
        - Suggest realistic technical and soft skills.
        - Provide three practical roadmap phases.
        - Use clear and professional language.
        - Return valid JSON only.
        """

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        ai_recommendations = json.loads(response.text)

        return jsonify({
            "status": "success",
            "recommendations": ai_recommendations
        })

    except Exception as e:
        app.logger.exception("Gemini Error")
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500


# =========================================
# AI CV ANALYSIS
# =========================================

@app.route("/api/analyze-cv", methods=["POST"])
def analyze_cv():

    # Check login session
    user_id = session.get("user_id")

    if not user_id:
        return jsonify({
            "status": "error",
            "message": "Please log in first."
        }), 401

    # Check uploaded file
    if "cv" not in request.files:
        return jsonify({
            "status": "error",
            "message": "Please upload a PDF file."
        }), 400

    file = request.files["cv"]

    if not file.filename:
        return jsonify({
            "status": "error",
            "message": "No file selected."
        }), 400

    if not file.filename.lower().endswith(".pdf"):
        return jsonify({
            "status": "error",
            "message": "Only PDF files are allowed."
        }), 400

    try:
        # Read PDF
        pdf = PdfReader(file)

        if pdf.is_encrypted:
            return jsonify({
                "status": "error",
                "message": "Please upload an unlocked PDF."
            }), 400

        if len(pdf.pages) > 10:
            return jsonify({
                "status": "error",
                "message": "Please upload a PDF with no more than 10 pages."
            }), 400

        cv_text = "\n".join(
            page.extract_text() or ""
            for page in pdf.pages
        ).strip()

        if not cv_text:
            return jsonify({
                "status": "error",
                "message": "No readable text found. Please upload a text-based PDF."
            }), 400

        if len(cv_text) > 30000:
            cv_text = cv_text[:30000]

        # Connect to Gemini
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            return jsonify({
                "status": "error",
                "message": "Gemini API key is missing."
            }), 500

        client = genai.Client(api_key=api_key)

        prompt = f"""
        You are HerPath AI, a professional CV analysis assistant.

        Analyze the following CV and return ONLY valid JSON.

        CV TEXT:
        {cv_text}

        Use exactly this JSON structure:

        {{
            "overall_feedback": "Brief overall assessment",
            "strengths": ["Strength 1", "Strength 2"],
            "weaknesses": ["Area 1", "Area 2"],
            "skills_identified": ["Skill 1", "Skill 2"],
            "improvements": ["Suggestion 1", "Suggestion 2"],
            "career_suggestions": ["Career 1", "Career 2"],
            "summary": "A short final assessment"
        }}

        Requirements:
        - Give honest, constructive feedback.
        - Identify skills actually supported by the CV.
        - Do not invent qualifications or experience.
        - Suggest practical improvements.
        - Use professional and encouraging language.
        - Return valid JSON only, without Markdown.
        """

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        analysis = json.loads(response.text)

        return jsonify({
            "status": "success",
            "analysis": analysis
        })

    except Exception as e:
        app.logger.exception("CV Analysis Error")

    return jsonify({
        "status": "error",
        "message": str(e)
    }), 500


# Create database automatically
init_db()


if __name__ == "__main__":
    app.run(debug=True)
