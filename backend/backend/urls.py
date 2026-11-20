from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
def home(request):
    return JsonResponse({
        "message": "Welcome to SmartFindLost API",
        "status": "Backend is running successfully",
        "frontend": "http://localhost:3000/"
    })
urlpatterns = [
    path('', home, name='home'),
    path('admin/', admin.site.urls),

    # Authentication APIs
    path('api/auth/', include('accounts.urls')),

    # Item APIs (lost-items, found-items, nearby)
    path('api/', include('items.urls')),

    # Match APIs
    path('api/matches/', include('matching.urls')),

    # Notification APIs
    path('api/notifications/', include('notifications.urls')),

    # Claim APIs
    path('api/claims/', include('claims.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
