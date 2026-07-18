from rest_framework import serializers
from .models import TicketRequest

class TicketRequestSerializer(serializers.ModelSerializer):
    class Meta:
        model = TicketRequest
        fields = ['id', 'buyer_name', 'buyer_email', 'ticket_type', 'slip_image', 'status', 'ticket_code', 'created_at']
        read_only_fields = ['id', 'status', 'ticket_code', 'created_at']

    def validate_buyer_email(self, value):
        value = value.strip().lower()
        if TicketRequest.objects.filter(buyer_email__iexact=value).exclude(status='rejected').exists():
            raise serializers.ValidationError(
                "This email has already been used to request a ticket."
            )
        return value