# Backend

Run from the `backend` directory:

```bash
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Place the two trained pipeline files in the root project's `models/` directory using the filenames in `config.yaml`. The API is available at `http://localhost:8000`; interactive docs at `/docs`.

The model artifacts are not included in this starter bundle. The health endpoint reports `model_unavailable` until both files are present and load successfully.
