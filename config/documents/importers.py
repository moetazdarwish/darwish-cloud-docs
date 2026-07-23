import html
from pathlib import Path

from docx import Document as DocxDocument

ALLOWED_EXTENSIONS = {".txt", ".md", ".docx"}
MAX_UPLOAD_SIZE = 10 * 1024 * 1024  # 10 MB


def get_extension(filename: str) -> str:
    return Path(filename).suffix.lower()


def title_from_filename(filename: str) -> str:
    stem = Path(filename).stem.strip()
    return stem or "Untitled Document"


def text_to_html(text: str) -> str:
    """Escape text and wrap each line in a paragraph tag."""
    normalized = text.replace("\r\n", "\n").replace("\r", "\n")
    lines = normalized.split("\n")
    if not lines:
        return "<p></p>"
    return "".join(f"<p>{html.escape(line)}</p>" for line in lines)


def parse_docx_to_html(uploaded_file) -> str:
    """Extract paragraph text from a DOCX file as simple HTML."""
    document = DocxDocument(uploaded_file)
    paragraphs = [paragraph.text for paragraph in document.paragraphs]
    if not paragraphs:
        return "<p></p>"
    return "".join(f"<p>{html.escape(text)}</p>" for text in paragraphs)
