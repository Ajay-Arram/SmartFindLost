from django.db import models
from django.conf import settings
import uuid


class ClaimRequest(models.Model):
    """Ownership claim for a found item."""
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('under_review', 'Under Review'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('disputed', 'Disputed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    claimant = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='claims')
    found_item = models.ForeignKey('items.FoundItem', on_delete=models.CASCADE, related_name='claims')
    lost_item = models.ForeignKey('items.LostItem', on_delete=models.CASCADE, related_name='claims', null=True, blank=True)
    match = models.ForeignKey('matching.MatchRecord', on_delete=models.SET_NULL, null=True, blank=True, related_name='claims')
    
    # Private identifying information (never exposed publicly)
    description_proof = models.TextField(help_text="Describe unique identifying features of the item")
    additional_info = models.TextField(blank=True, help_text="Any additional information to prove ownership")
    proof_image = models.ImageField(upload_to='claim_proofs/', blank=True, null=True)
    
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    admin_notes = models.TextField(blank=True)
    reviewed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='reviewed_claims')
    reviewed_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'claim_requests'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status']),
        ]

    def __str__(self):
        return f"Claim by {self.claimant} for {self.found_item.title} [{self.status}]"


class AdminAction(models.Model):
    """Log of admin actions for audit trail."""
    ACTION_CHOICES = [
        ('approve_claim', 'Approved Claim'),
        ('reject_claim', 'Rejected Claim'),
        ('remove_item', 'Removed Item'),
        ('ban_user', 'Banned User'),
        ('resolve_dispute', 'Resolved Dispute'),
        ('other', 'Other'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    admin = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='admin_actions')
    action_type = models.CharField(max_length=20, choices=ACTION_CHOICES)
    description = models.TextField()
    target_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='actions_received')
    claim = models.ForeignKey(ClaimRequest, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'admin_actions'
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.admin} - {self.action_type} at {self.created_at}"
