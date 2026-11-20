from django.contrib import admin
from .models import MatchRecord

@admin.register(MatchRecord)
class MatchRecordAdmin(admin.ModelAdmin):
    list_display = ['lost_item', 'found_item', 'overall_score', 'status', 'created_at']
    list_filter = ['status']
    readonly_fields = ['overall_score', 'image_score', 'category_score', 'color_score', 'description_score', 'location_score']
