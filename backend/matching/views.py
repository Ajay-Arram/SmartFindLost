import logging
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import MatchRecord
from .serializers import MatchRecordSerializer, MatchResponseSerializer
from items.models import LostItem, FoundItem

logger = logging.getLogger(__name__)


class MatchListView(generics.ListAPIView):
    """List matches for the current user."""
    serializer_class = MatchRecordSerializer

    def get_queryset(self):
        user = self.request.user
        return MatchRecord.objects.filter(
            models.Q(lost_item__user=user) | models.Q(found_item__user=user)
        ).select_related('lost_item', 'found_item').prefetch_related(
            'lost_item__images', 'found_item__images'
        )


class MatchDetailView(generics.RetrieveAPIView):
    """Get details of a specific match."""
    serializer_class = MatchRecordSerializer

    def get_queryset(self):
        user = self.request.user
        return MatchRecord.objects.filter(
            models.Q(lost_item__user=user) | models.Q(found_item__user=user)
        ).select_related('lost_item', 'found_item').prefetch_related(
            'lost_item__images', 'found_item__images'
        )


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def generate_matches(request):
    """
    Generate AI matches for a specific item or all active items of the user.
    POST body can include: { "item_id": "uuid", "item_type": "lost" | "found" }
    """
    item_id = request.data.get('item_id')
    item_type = request.data.get('item_type', 'lost')

    try:
        from .services.clip_engine import compute_match_score
        from django.conf import settings as django_settings

        threshold = getattr(django_settings, 'AI_MATCH_THRESHOLD', 0.35)
        matches_created = 0

        if item_id:
            if item_type == 'lost':
                lost_item = LostItem.objects.prefetch_related('images').get(
                    id=item_id, user=request.user, status='active'
                )
                found_items = FoundItem.objects.filter(status='active').prefetch_related('images')
                for found_item in found_items:
                    if MatchRecord.objects.filter(lost_item=lost_item, found_item=found_item).exists():
                        continue
                    scores = compute_match_score(lost_item, found_item)
                    if scores['overall_score'] >= threshold:
                        match = MatchRecord.objects.create(lost_item=lost_item, found_item=found_item, **scores)
                        _notify_match(match)
                        matches_created += 1
            else:
                found_item = FoundItem.objects.prefetch_related('images').get(
                    id=item_id, user=request.user, status='active'
                )
                lost_items = LostItem.objects.filter(status='active').prefetch_related('images')
                for lost_item in lost_items:
                    if MatchRecord.objects.filter(lost_item=lost_item, found_item=found_item).exists():
                        continue
                    scores = compute_match_score(lost_item, found_item)
                    if scores['overall_score'] >= threshold:
                        match = MatchRecord.objects.create(lost_item=lost_item, found_item=found_item, **scores)
                        _notify_match(match)
                        matches_created += 1
        else:
            # Match all active items of the user
            for lost_item in LostItem.objects.filter(user=request.user, status='active').prefetch_related('images'):
                for found_item in FoundItem.objects.filter(status='active').prefetch_related('images'):
                    if MatchRecord.objects.filter(lost_item=lost_item, found_item=found_item).exists():
                        continue
                    scores = compute_match_score(lost_item, found_item)
                    if scores['overall_score'] >= threshold:
                        match = MatchRecord.objects.create(lost_item=lost_item, found_item=found_item, **scores)
                        _notify_match(match)
                        matches_created += 1

        return Response({
            'message': f'{matches_created} new match(es) found.',
            'matches_created': matches_created,
        })

    except (LostItem.DoesNotExist, FoundItem.DoesNotExist):
        return Response({'error': 'Item not found or not owned by you.'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        logger.error(f"Error generating matches: {e}", exc_info=True)
        return Response({'error': f'Match generation failed: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def respond_to_match(request, match_id):
    """Accept or reject a match."""
    try:
        from django.db import models
        match = MatchRecord.objects.get(
            id=match_id,
        )
        # Verify user owns one of the items
        if match.lost_item.user != request.user and match.found_item.user != request.user:
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)

        serializer = MatchResponseSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        action = serializer.validated_data['action']
        match.status = 'accepted' if action == 'accept' else 'rejected'
        match.responded_by = request.user
        match.responded_at = timezone.now()
        match.save()

        return Response(MatchRecordSerializer(match, context={'request': request}).data)
    except MatchRecord.DoesNotExist:
        return Response({'error': 'Match not found.'}, status=status.HTTP_404_NOT_FOUND)


def _notify_match(match):
    """Create notifications for both users involved in a match."""
    from notifications.models import Notification
    from django.core.mail import send_mail
    from django.conf import settings as django_settings

    # Notify lost item owner
    Notification.objects.create(
        user=match.lost_item.user,
        type='match_found',
        title='Potential Match Found!',
        message=f'Your lost item "{match.lost_item.title}" may match a found item "{match.found_item.title}" '
                f'(Score: {match.overall_score:.0%})',
        link=f'/matches/{match.id}',
        match=match,
    )

    # Notify found item owner
    Notification.objects.create(
        user=match.found_item.user,
        type='match_found',
        title='Potential Match Found!',
        message=f'A found item "{match.found_item.title}" may match a lost item "{match.lost_item.title}" '
                f'(Score: {match.overall_score:.0%})',
        link=f'/matches/{match.id}',
        match=match,
    )

    # Send email notifications
    for user in [match.lost_item.user, match.found_item.user]:
        if user.email_notifications and user.email:
            try:
                send_mail(
                    'Smart Lost & Found - Potential Match Found!',
                    f'A potential match has been found with a score of {match.overall_score:.0%}. '
                    f'Login to view details.',
                    django_settings.DEFAULT_FROM_EMAIL,
                    [user.email],
                    fail_silently=True,
                )
            except Exception:
                pass


# Need to import models for Q objects
from django.db import models
