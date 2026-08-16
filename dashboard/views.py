from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib.auth.forms import AuthenticationForm
from django.shortcuts import render, get_object_or_404, redirect
from django.core.mail import send_mail
from django.contrib import messages
from django.conf import settings
from django.db.models import Q
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.utils import timezone
import random
import logging
logger = logging.getLogger(__name__)
from tickets.email import send_ticket_confirmation_email
from tickets.models import TicketRequest

TOTAL_CAPACITY = 1000


def _generate_unique_code():
    while True:
        code = str(random.randint(100000, 999999))
        if not TicketRequest.objects.filter(ticket_code=code).exists():
            return code


def _nav_counts():
    return {
        'pending_count': TicketRequest.objects.filter(status='pending').count(),
        'issued_count': TicketRequest.objects.exclude(ticket_code__isnull=True).count(),
    }


def login_view(request):
    if request.user.is_authenticated:
        return redirect('dashboard_home')

    next_url = request.POST.get('next') or request.GET.get('next') or 'dashboard_home'

    if request.method == 'POST':
        username = request.POST.get('username', '')
        password = request.POST.get('password', '')
        user = authenticate(request, username=username, password=password)

        if user is not None:
            login(request, user)
            return redirect(next_url)

        form = AuthenticationForm(request, data=request.POST)
        form.is_valid()
        return render(request, 'dashboard/login.html', {'form': form, 'next': next_url})

    return render(request, 'dashboard/login.html', {'form': AuthenticationForm(), 'next': next_url})


def logout_view(request):
    logout(request)
    return redirect('login')


@login_required
def dashboard_home(request):
    all_tickets = TicketRequest.objects.all()
    registered_clients = all_tickets.values('buyer_email').distinct().count()
    sold = all_tickets.filter(status__in=['confirmed', 'hold']).count()
    available = max(TOTAL_CAPACITY - sold, 0)

    context = {
        'active_page': 'dashboard',
        'registered_clients': registered_clients,
        'sold': sold,
        'available': available,
        'total_capacity': TOTAL_CAPACITY,
        'recent_slips': all_tickets.order_by('-created_at')[:5],
        'recent_tickets': all_tickets.exclude(ticket_code__isnull=True).order_by('-id')[:5],
        **_nav_counts(),
    }
    return render(request, 'dashboard/index.html', context)


@login_required
def upload_slips_list(request):
    status_filter = request.GET.get('status', 'pending')
    search = request.GET.get('q', '')

    tickets = TicketRequest.objects.all()
    if status_filter != 'all':
        tickets = tickets.filter(status=status_filter)
    if search:
        tickets = tickets.filter(buyer_email__icontains=search)

    context = {
        'active_page': 'slips',
        'tickets': tickets,
        'status_filter': status_filter,
        'search': search,
        **_nav_counts(),
    }
    return render(request, 'dashboard/upload_slips.html', context)


@login_required
def issued_tickets_list(request):
    status_filter = request.GET.get('status', 'confirmed')
    search = request.GET.get('q', '')

    tickets = TicketRequest.objects.select_related('confirmed_by').exclude(ticket_code__isnull=True)
    if status_filter != 'all':
        tickets = tickets.filter(status=status_filter)
    if search:
        tickets = tickets.filter(Q(buyer_email__icontains=search) | Q(ticket_code__icontains=search))

    context = {
        'active_page': 'tickets',
        'tickets': tickets,
        'status_filter': status_filter,
        'search': search,
        **_nav_counts(),
    }
    return render(request, 'dashboard/issued_tickets.html', context)


@login_required
def update_ticket_status(request, ticket_id):
    if request.method != 'POST':
        return redirect('dashboard_home')

    ticket = get_object_or_404(TicketRequest, id=ticket_id)
    new_status = request.POST.get('status')

    if new_status not in dict(TicketRequest.STATUS_CHOICES):
        messages.error(request, "Invalid status.")
        return redirect('dashboard_home')

    ticket.status = new_status

    if new_status == 'confirmed':
        if not ticket.ticket_code:
            ticket.ticket_code = _generate_unique_code()
        ticket.confirmed_by = request.user
        ticket.confirmed_at = timezone.now()
        ticket.save()

        try:
            send_ticket_confirmation_email(ticket)
            messages.success(request, f"Confirmed — code {ticket.ticket_code} sent to {ticket.buyer_email}.")
        except Exception:
            logger.exception(f"Failed to send confirmation email for ticket {ticket.id}")
            messages.warning(request, f"Confirmed — code {ticket.ticket_code}, but the email failed to send to {ticket.buyer_email}.")
    else:
        ticket.save()
        messages.info(request, f"{ticket.buyer_email} marked as {ticket.get_status_display()}.")

    next_url = request.POST.get('next') or 'dashboard_home'
    return redirect(next_url)


@login_required
@require_POST
def mark_ticket_used(request, ticket_id):
    ticket = get_object_or_404(TicketRequest, id=ticket_id)

    if ticket.status != 'confirmed':
        return JsonResponse(
            {'ok': False, 'error': 'Only confirmed tickets can be marked as used.'},
            status=400,
        )

    ticket.is_used = not ticket.is_used
    ticket.used_at = timezone.now() if ticket.is_used else None
    ticket.save(update_fields=['is_used', 'used_at'])

    return JsonResponse({
        'ok': True,
        'is_used': ticket.is_used,
        'used_at': ticket.used_at.strftime('%b %-d, %H:%M') if ticket.used_at else None,
    })


def root_redirect(request):
    if request.user.is_authenticated:
        return redirect('dashboard_home')
    return redirect('login')