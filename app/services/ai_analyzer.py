"""
Service for analyzing log entries using Google Gemini.
"""

import os
import datetime

from google import genai
from tenacity import retry, stop_after_attempt, wait_exponential

from app import db, celery_app
from app.models.log_entry import LogEntry
from app.models.analysis_result import AnalysisResult


@celery_app.task(bind=True)
def run_ai_analysis(self, batch_id: str) -> str:
    """
    Background Celery task to analyze a log batch using the Gemini API.

    Args:
        self: The Celery task instance.
        batch_id (str): The ID of the log batch to analyze.

    Returns:
        str: The task ID of the Celery task.
    """
    task_id = self.request.id

    result_record = AnalysisResult(
        id=task_id, # type: ignore
        batch_id=batch_id, # type: ignore
        status='RUNNING' # type: ignore
    )
    db.session.add(result_record)
    db.session.commit()

    try:
        logs = LogEntry.query.filter_by(batch_id=batch_id).all()
        if not logs:
            raise ValueError(f"No logs found for batch_id '{batch_id}'")

        from collections import Counter

        # Deduplicate identical log messages to drastically reduce token usage
        log_counts = Counter(f"[{entry.level}] {entry.message}" for entry in logs)
        
        log_lines = []
        for line, count in log_counts.items():
            if count > 1:
                log_lines.append(f"{line} (Repeated {count} times)")
            else:
                log_lines.append(line)

        log_text = "\n".join(log_lines)

        # Truncate to a safe limit if still too large (8000 chars is ~2000 tokens)
        if len(log_text) > 8000:
            log_text = log_text[:8000] + "\n... (truncated due to size limits)"

        client = genai.Client(api_key=os.getenv('GEMINI_API_KEY'))

        system_prompt = (
    "You are a senior systems reliability engineer.\n"
    "Analyze logs and extract ONLY real issues.\n\n"

    "Rules:\n"
    "- Be concise. No explanations.\n"
    "- Ignore normal logs.\n"
    "- Focus on errors, warnings, anomalies.\n"
    "- Deduplicate similar issues.\n"
    "- Do NOT hallucinate.\n\n"
    "- Ignore INFO and DEBUG logs unless they repeat excessively or indicate abnormal behavior.\n"

    "Output STRICT JSON ONLY:\n"
    "{\n"
    '  "findings": "max 2 lines summary",\n'
    '  "anomalies": ["issue 1", "issue 2"],\n'
    '  "solution": "max 2 lines actionable fix"\n'
    "}\n\n"

    "Constraints:\n"
    "- findings ≤ 2 lines\n"
    "- solution ≤ 2 lines\n"
    "- anomalies = short phrases only\n\n"

    "If no issues:\n"
    '{ "findings": "No significant issues", "anomalies": [], "solution": "" }'
)

        @retry(stop=stop_after_attempt(5), wait=wait_exponential(multiplier=1, min=2, max=15))
        def call_gemini_api():
            """
            Call the Gemini API to generate content with retries.

            Returns:
                GenerateContentResponse: The response from the Gemini API.
            """
            return client.models.generate_content(
                model="gemini-2.5-flash-lite",
                contents=f"{system_prompt}\n\nLog entries:\n{log_text}",
            )

        response = call_gemini_api()

        analysis_content = response.text

        result_record.status = 'SUCCESS'
        result_record.findings = analysis_content
        result_record.completed_at = datetime.datetime.now(datetime.UTC)

    except Exception as exc:
        result_record.status = 'FAILURE'
        result_record.error_message = str(exc)
        result_record.completed_at = datetime.datetime.now(datetime.UTC)

    finally:
        db.session.commit()

    return task_id
