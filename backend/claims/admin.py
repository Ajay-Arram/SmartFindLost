from django.contrib import admin
from .models import ClaimRequest, AdminAction

@admin.register(ClaimRequest)
class ClaimRequestAdmin(admin.ModelAdmin):
    list_display = ['claimant', 'found_item', 'status', 'created_at', 'reviewed_by']
    list_filter = ['status']
    search_fields = ['claimant__email', 'found_item__title']

@admin.register(AdminAction)
class AdminActionAdmin(admin.ModelAdmin):
    list_display = ['admin', 'action_type', 'created_at']
    list_filter = ['action_type']
