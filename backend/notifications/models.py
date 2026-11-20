from django.db import models
from django.conf import settings
import uuid


class Notification(models.Model):
    """In-app and email notifications."""
    TYPE_CHOICES = [
        ('match_found', 'New Match Found'),
        ('claim_received', 'Claim Received'),
        ('claim_approved', 'Claim Approved'),
        ('claim_rejected', 'Claim Rejected'),
        ('item_resolved', 'Item Resolved'),
        ('admin_action', 'Admin Action'),
        ('system', 'System Notification'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    title = models.CharField(max_length=200)
    message = models.TextField()
    link = models.CharField(max_length=500, blank=True)  # Frontend URL to navigate to
    is_read = models.BooleanField(default=False)
    email_sent = models.BooleanField(default=False)
    
    # Optional references
    match = models.ForeignKey('matching.MatchRecord', on_delete=models.SET_NULL, null=True, blank=True)
    claim = models.ForeignKey('claims.ClaimRequest', on_delete=models.SET_NULL, null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read']),
        ]

    def __str__(self):
        return f"[{'Read' if self.is_read else 'Unread'}] {self.title} → {self.user}"
