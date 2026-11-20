from django.urls import path
from . import views

urlpatterns = [
    path('', views.ClaimListCreateView.as_view(), name='claim-list-create'),
    path('<uuid:pk>/', views.ClaimDetailView.as_view(), name='claim-detail'),
    path('<uuid:claim_id>/status/', views.update_claim_status, name='claim-update-status'),

    # Admin endpoints
    path('admin/statistics/', views.admin_statistics, name='admin-statistics'),
    path('admin/users/', views.admin_users, name='admin-users'),
    path('admin/users/<uuid:user_id>/', views.admin_update_user, name='admin-update-user'),
    path('admin/matches/', views.admin_all_matches, name='admin-all-matches'),
]
