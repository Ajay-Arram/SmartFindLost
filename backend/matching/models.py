from django.db import models
from django.conf import settings
import uuid


class MatchRecord(models.Model):
    """AI-generated match between lost and found items."""
    STATUS_CHOICES = [
        ('pending', 'Pending Review'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
        ('resolved', 'Resolved'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    lost_item = models.ForeignKey('items.LostItem', on_delete=models.CASCADE, related_name='matches')
    found_item = models.ForeignKey('items.FoundItem', on_delete=models.CASCADE, related_name='matches')
    
    # Similarity scores (0.0 to 1.0)
    overall_score = models.FloatField()
    image_score = models.FloatField(default=0.0)
    category_score = models.FloatField(default=0.0)
    color_score = models.FloatField(default=0.0)
    description_score = models.FloatField(default=0.0)
    location_score = models.FloatField(default=0.0)
    
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='pending')
    responded_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True, related_name='match_responses')
    responded_at = models.DateTimeField(null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'match_records'
        ordering = ['-overall_score', '-created_at']
        unique_together = ['lost_item', 'found_item']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['-overall_score']),
        ]

    def __str__(self):
        return f"Match: {self.lost_item.title} ↔ {self.found_item.title} ({self.overall_score:.0%})"
