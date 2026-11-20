from django.contrib import admin
from .models import LostItem, FoundItem, ItemImage


class ItemImageInline(admin.TabularInline):
    model = ItemImage
    extra = 0
    readonly_fields = ['created_at']


@admin.register(LostItem)
class LostItemAdmin(admin.ModelAdmin):
    list_display = ['title', 'category', 'city', 'status', 'user', 'date_lost', 'created_at']
    list_filter = ['category', 'status', 'city']
    search_fields = ['title', 'description', 'city']
    inlines = [ItemImageInline]


@admin.register(FoundItem)
class FoundItemAdmin(admin.ModelAdmin):
    list_display = ['title', 'category', 'city', 'status', 'user', 'date_found', 'created_at']
    list_filter = ['category', 'status', 'city']
    search_fields = ['title', 'description', 'city']
    inlines = [ItemImageInline]
