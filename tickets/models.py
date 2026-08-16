from django.db import models
from django.contrib.auth.models import User

class TicketRequest(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('confirmed', 'Confirmed'),
        ('hold', 'Hold'),
        ('rejected', 'Rejected'),
    ]

    buyer_name = models.CharField(max_length=255)
    buyer_email = models.EmailField()
    slip_image = models.ImageField(upload_to='payment_slips/%Y/%m/')
    ticket_type = models.CharField(max_length=50,null=True, blank=True)
    status = models.CharField(max_length=10, choices=STATUS_CHOICES, default='pending')
    ticket_code = models.CharField(max_length=6, unique=True, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    confirmed_at = models.DateTimeField(null=True, blank=True)
    confirmed_by = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL)

    is_used = models.BooleanField(default=False)
    used_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['buyer_email'],
                condition=models.Q(~models.Q(status='rejected')),
                name='unique_active_buyer_email',
            )
        ]

    def __str__(self):
        return f"{self.buyer_name} ({self.buyer_email}) - {self.ticket_type} - {self.status}"