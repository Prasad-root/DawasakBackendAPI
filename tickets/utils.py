import io
import img2pdf
from PIL import Image, ImageDraw, ImageFont
from django.conf import settings

TEMPLATE_PATH = settings.BASE_DIR / 'static' / 'tickets' / 'ticket_template.png'
FONT_PATH = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

CODE_BOXES = [(1251, 1292), (1304, 1344), (1356, 1397), (1409, 1449), (1461, 1502), (1514, 1555)]
CODE_Y_TOP, CODE_Y_BOTTOM = 448, 520
DIGIT_COLOR = '#16140f'
FONT_SIZE = 48


def generate_ticket_pdf(ticket) -> bytes:
    if not ticket.ticket_code or len(ticket.ticket_code) != 6:
        raise ValueError("Ticket must have a 6-digit ticket_code before generating the PDF.")

    img = Image.open(TEMPLATE_PATH).convert('RGB')
    draw = ImageDraw.Draw(img)
    font = ImageFont.truetype(FONT_PATH, FONT_SIZE)

    box_h = CODE_Y_BOTTOM - CODE_Y_TOP
    for digit, (x1, x2) in zip(ticket.ticket_code, CODE_BOXES):
        box_w = x2 - x1
        bbox = draw.textbbox((0, 0), digit, font=font)
        tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
        tx = x1 + (box_w - tw) / 2 - bbox[0]
        ty = CODE_Y_TOP + (box_h - th) / 2 - bbox[1]
        draw.text((tx, ty), digit, font=font, fill=DIGIT_COLOR)

    # Convert the finished image to a PDF in memory
    img_buffer = io.BytesIO()
    img.save(img_buffer, format='PNG')
    img_buffer.seek(0)

    pdf_bytes = img2pdf.convert(img_buffer.read())
    return pdf_bytes