from django.urls import path
from . import views

urlpatterns = [
    path('', views.MatchListView.as_view(), name='match-list'),
    path('generate/', views.generate_matches, name='generate-matches'),
    path('<uuid:match_id>/', views.MatchDetailView.as_view(), name='match-detail'),
    path('<uuid:match_id>/respond/', views.respond_to_match, name='match-respond'),
]
