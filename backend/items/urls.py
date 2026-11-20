from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'lost-items', views.LostItemViewSet, basename='lost-item')
router.register(r'found-items', views.FoundItemViewSet, basename='found-item')

urlpatterns = [
    path('', include(router.urls)),
    path('items/nearby/', views.nearby_items, name='nearby-items'),
]
