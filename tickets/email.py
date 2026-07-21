from django.core.mail import EmailMultiAlternatives
from django.template.loader import render_to_string
from django.conf import settings
from .utils import generate_ticket_pdf

def send_ticket_confirmation_email(
        ticket,
        event_name="දවසක් - Film in Concert",
        event_date="06 August 2026, Thursday · 6:30 PM",
        venue="SLTC Amphitheatre, Sri Lanka Technology Campus",
        admission_type="General Admission",
        organizer_names="SLTC",
    ):
    
    context = {
        'buyer_name': ticket.buyer_name,
        'ticket_code': ticket.ticket_code,
        'event_name': event_name,
        'event_date': event_date,
        'venue': venue,
        'admission_type': f"{ticket.ticket_type.upper()} Admission",
        'organizer_names': organizer_names,
    }

    html_body = render_to_string('emails/ticket_confirmation.html', context)
    text_body = (
        f"Hi {ticket.buyer_name},\n\n"
        f"Your payment has been verified for {event_name}.\n"
        f"Your ticket code is: {ticket.ticket_code}\n\n"
        f"{event_date} — {venue}\n"
        f"Admission: {admission_type}\n\n"
        f"Save this email or take a screenshot of your ticket code — "
        f"you'll need to show it at entry."
    )

    email = EmailMultiAlternatives(
        subject=f"Your Ticket is Confirmed — {event_name}",
        body=text_body,
        from_email=settings.DEFAULT_FROM_EMAIL,
        to=[ticket.buyer_email],
    )
    email.attach_alternative(html_body, "text/html")

    email.send()