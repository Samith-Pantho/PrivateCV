import os
import pdfplumber
from docx import Document
import io

def extract_text_from_pdf(file_bytes):
    text = ""
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            if not pdf.pages:
                raise ValueError("The PDF file appears to be empty.")
            for page in pdf.pages:
                page_text = page.extract_text()
                if page_text:
                    text += page_text + "\n"
        
        if not text.strip():
            # Could be a scanned PDF or images only
            return "Note: No extractable text found in PDF. It might be a scanned document or image-based PDF."
            
    except Exception as e:
        raise ValueError(f"Error reading PDF: {str(e)}")
        
    return text.strip()

def extract_text_from_docx(file_bytes):
    doc = Document(io.BytesIO(file_bytes))
    text = "\n".join([para.text for para in doc.paragraphs])
    return text

def extract_text(file_content, filename):
    ext = os.path.splitext(filename)[1].lower()
    if ext == '.pdf':
        return extract_text_from_pdf(file_content)
    elif ext == '.docx':
        return extract_text_from_docx(file_content)
    else:
        raise ValueError(f"Unsupported file format: {ext}")
