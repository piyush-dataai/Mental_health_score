# Mental_health_score
# 🧠 MindScore – Mental Health Score Prediction

MindScore is a Machine Learning-based project designed to predict mental health scores by analyzing lifestyle habits, social media usage, academic activities, and behavioral patterns.

The project demonstrates how machine learning can be used to identify patterns in behavioral data and generate predictive insights related to mental well-being.

## 🚀 Features

- Mental health score prediction using Machine Learning.
- Data preprocessing and exploratory data analysis.
- Feature engineering and model evaluation.
- FastAPI-based backend for prediction.
- REST API integration.
- Trained model loading using Joblib.
- User-friendly frontend interface.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Python | Programming |
| Pandas & NumPy | Data Processing |
| Scikit-learn | Machine Learning |
| FastAPI | Backend API |
| Joblib | Model Serialization |
| HTML & CSS | Frontend |
| JavaScript | Frontend Functionality |

## 📂 Project Structure

```text
MindScore/
│
├── backend/
│   ├── main.py
│   └── Mental_Health_Model.pkl
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── dataset/
├── notebooks/
├── requirements.txt
├── README.md
└── .gitignore
```

## ⚙️ Installation & Setup

**1. Clone the repository**

```bash
git clone YOUR_REPOSITORY_URL
cd MindScore
```

**2. Create a virtual environment**

```bash
python -m venv venv
```

**3. Activate the environment**

Windows:

```bash
venv\Scripts\activate
```

**4. Install dependencies**

```bash
pip install -r requirements.txt
```

**5. Run the FastAPI application**

```bash
uvicorn main:app --reload
```

**6. Open API documentation**

Visit:

```text
http://127.0.0.1:8000/docs
```

## 🎯 Project Objective

To demonstrate the practical implementation of machine learning in analyzing behavioral and lifestyle data to generate mental well-being-related predictions.

## ⚠️ Disclaimer

MindScore is an educational machine learning project. Its predictions are not clinical diagnoses and should not replace professional mental health assessments.

## 👨‍💻 Author

**Piyush**

Machine Learning | Data Science | Python
