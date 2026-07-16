from django.contrib import admin
from .models import TicketRequest

@admin.register(TicketRequest)
class TicketRequestAdmin(admin.ModelAdmin):
    list_display = ['buyer_name', 'buyer_email', 'status', 'ticket_code', 'created_at']
    list_filter = ['status']
    search_fields = ['buyer_name', 'buyer_email', 'ticket_code']