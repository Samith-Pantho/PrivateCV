import sys
import os

# Add the current directory to sys.path to allow importing from the current package
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from backend.nlp_utils import calculate_similarity
import json

sample_jd = """
Job Title: Senior Software Engineer
Mandatory Requirements:
- 5+ years of experience with Python and FastAPI
- Expert knowledge of PostgreSQL and database optimization
- Mandatory experience with Docker and Kubernetes
- No experience with PHP is required (just kidding, checking negation)

Preferred Requirements:
- Experience with AWS and cloud-native architectures
- Knowledge of React.js is a plus

Responsibilities:
- Build scalable backend services
- Optimize database queries

Required Years of Experience: 5
Required Domain: Fintech
"""

sample_cv = """
John Doe
Summary: Experienced backend engineer with 8 years in Python development.
Experience:
- Developed high-performance APIs using FastAPI and Python for 6 years in the Fintech industry.
- Optimized PostgreSQL databases reducing query time by 40%.
- Extensive experience with Docker; however, I have no experience with Kubernetes yet.
- Worked on AWS for 2 years.

Skills: Python, FastAPI, PostgreSQL, Docker, AWS, SQL.
Total Years of Experience: 8
Domain History: Fintech, E-commerce
Education: B.S. in Computer Science
"""

def test():
    print("Testing Advanced Similarity Logic...")
    result = calculate_similarity(sample_jd, sample_cv)
    print(json.dumps(result, indent=2))

if __name__ == "__main__":
    test()
