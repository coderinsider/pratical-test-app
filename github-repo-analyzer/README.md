# GitHub Repo Analyzer

GitHub Repo Analyzer is a Flask-based web application that analyzes GitHub repositories for security, best practices, code quality, testing, and documentation health.

## Features

- Analyze public GitHub repositories from a simple web interface
- Review repository security practices and findings
- Evaluate engineering best practices
- Assess code quality signals
- Inspect testing and CI/CD-related coverage indicators
- Check documentation completeness and quality
- Present results in a consolidated report

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd github-repo-analyzer
   ```
2. Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

## Usage

1. Start the Flask application:
   ```bash
   python app.py
   ```
2. Open your browser and visit:
   ```
   http://127.0.0.1:5001
   ```

## Tech Stack

- Python
- Flask

## Contributing Guidelines

Contributions are welcome. To contribute:

1. Fork the repository and create a feature branch.
2. Make your changes with clear, focused commits.
3. Run available tests before submitting your work.
4. Open a pull request with a summary of the change and any relevant context.

Please be respectful and follow the repository's code of conduct.