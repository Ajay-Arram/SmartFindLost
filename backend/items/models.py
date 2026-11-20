from django.db import models
from django.conf import settings
import uuid


CATEGORY_CHOICES = [
    ('electronics', 'Electronics'),
    ('clothing', 'Clothing & Accessories'),
    ('documents', 'Documents & IDs'),
    ('bags', 'Bags & Luggage'),
    ('keys', 'Keys'),
    ('jewelry', 'Jewelry & Watches'),
    ('wallets', 'Wallets & Purses'),
    ('phones', 'Mobile Phones'),
    ('laptops', 'Laptops & Tablets'),
    ('books', 'Books & Stationery'),
    ('sports', 'Sports Equipment'),
    ('pets', 'Pets'),
    ('other', 'Other'),
]

COLOR_CHOICES = [
    ('black', 'Black'),
    ('white', 'White'),
    ('red', 'Red'),
    ('blue', 'Blue'),
    ('green', 'Green'),
    ('yellow', 'Yellow'),
    ('orange', 'Orange'),
    ('purple', 'Purple'),
    ('pink', 'Pink'),
    ('brown', 'Brown'),
    ('gray', 'Gray'),
    ('silver', 'Silver'),
    ('gold', 'Gold'),
    ('multicolor', 'Multicolor'),
    ('other', 'Other'),
]

STATUS_CHOICES = [
    ('active', 'Active'),
    ('matched', 'Matched'),
    ('resolved', 'Resolved'),
    ('withdrawn', 'Withdrawn'),
]

CONTACT_CHOICES = [
    ('email', 'Email'),
    ('phone', 'Phone'),
    ('both', 'Both'),
    ('platform', 'Platform Only'),
]


class LostItem(models.Model):
    """Lost item report."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='lost_items')
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    description = models.TextField()
    color = models.CharField(max_length=20, choices=COLOR_CHOICES)
    date_lost = models.DateField()
    location_name = models.CharField(max_length=300)
    city = models.CharField(max_length=100)
    area = models.CharField(max_length=200, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    contact_preference = models.CharField(max_length=10, choices=CONTACT_CHOICES, default='platform')
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'lost_items'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['category']),
            models.Index(fields=['city']),
            models.Index(fields=['status']),
            models.Index(fields=['date_lost']),
        ]

    def __str__(self):
        return f"[LOST] {self.title} - {self.city}"


class FoundItem(models.Model):
    """Found item report."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='found_items')
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES)
    description = models.TextField()
    color = models.CharField(max_length=20, choices=COLOR_CHOICES)
    date_found = models.DateField()
    location_name = models.CharField(max_length=300)
    city = models.CharField(max_length=100)
    area = models.CharField(max_length=200, blank=True)
    latitude = models.FloatField(null=True, blank=True)
    longitude = models.FloatField(null=True, blank=True)
    contact_preference = models.CharField(max_length=10, choices=CONTACT_CHOICES, default='platform')
    status = models.CharField(max_length=15, choices=STATUS_CHOICES, default='active')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'found_items'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['category']),
            models.Index(fields=['city']),
            models.Index(fields=['status']),
            models.Index(fields=['date_found']),
        ]

    def __str__(self):
        return f"[FOUND] {self.title} - {self.city}"


class ItemImage(models.Model):
    """Images for lost/found items."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    lost_item = models.ForeignKey(LostItem, on_delete=models.CASCADE, related_name='images', null=True, blank=True)
    found_item = models.ForeignKey(FoundItem, on_delete=models.CASCADE, related_name='images', null=True, blank=True)
    image = models.ImageField(upload_to='item_images/')
    is_primary = models.BooleanField(default=False)
    embedding = models.BinaryField(null=True, blank=True)  # Stored CLIP embedding
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'item_images'
        ordering = ['-is_primary', 'created_at']

    def __str__(self):
        item = self.lost_item or self.found_item
        return f"Image for {item}"

    @property
    def item(self):
        return self.lost_item or self.found_item

    @property
    def item_type(self):
        return 'lost' if self.lost_item else 'found'
