from reportlab.lib.pagesizes import LETTER
from reportlab.pdfgen import canvas
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer
import io

def generate_resume_pdf(text_content):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=LETTER)
    styles = getSampleStyleSheet()
    
    story = []
    
    lines = text_content.split('\n')
    for line in lines:
        if line.strip():
            # Basic formatting: if it looks like a header, make it bold
            style = styles['Normal']
            if line.isupper() and len(line) < 50:
                style = styles['Heading2']
            
            p = Paragraph(line, style)
            story.append(p)
            story.append(Spacer(1, 10))
            
    doc.build(story)
    buffer.seek(0)
    return buffer.getvalue()
