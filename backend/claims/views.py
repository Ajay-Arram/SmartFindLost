from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .models import ClaimRequest, AdminAction
from .serializers import ClaimRequestSerializer, ClaimStatusUpdateSerializer, AdminActionSerializer
from notifications.models import Notification

User = get_user_model()


class IsAdminUser(permissions.BasePermission):
    """Check if user is admin."""
    def has_permission(self, request, view):
        return request.user.is_authenticated and (request.user.role == 'admin' or request.user.is_superuser)


class ClaimListCreateView(generics.ListCreateAPIView):
    """List user's claims or create a new claim."""
    serializer_class = ClaimRequestSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin' or user.is_superuser:
            return ClaimRequest.objects.all().select_related('claimant', 'found_item', 'lost_item')
        return ClaimRequest.objects.filter(claimant=user).select_related('claimant', 'found_item', 'lost_item')


class ClaimDetailView(generics.RetrieveAPIView):
    """Get claim details."""
    serializer_class = ClaimRequestSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'admin' or user.is_superuser:
            return ClaimRequest.objects.all().select_related('claimant', 'found_item', 'lost_item')
        return ClaimRequest.objects.filter(
            claimant=user
        ).select_related('claimant', 'found_item', 'lost_item')


@api_view(['PATCH'])
@permission_classes([permissions.IsAuthenticated, IsAdminUser])
def update_claim_status(request, claim_id):
    """Admin: update claim status."""
    try:
        claim = ClaimRequest.objects.get(id=claim_id)
        serializer = ClaimStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        old_status = claim.status
        claim.status = serializer.validated_data['status']
        claim.admin_notes = serializer.validated_data.get('admin_notes', claim.admin_notes)
        claim.reviewed_by = request.user
        claim.reviewed_at = timezone.now()
        claim.save()

        # Create admin action log
        AdminAction.objects.create(
            admin=request.user,
            action_type='approve_claim' if claim.status == 'approved' else 'reject_claim',
            description=f'Claim status changed from {old_status} to {claim.status}',
            target_user=claim.claimant,
            claim=claim,
        )

        # Notify claimant
        notification_type = 'claim_approved' if claim.status == 'approved' else 'claim_rejected'
        Notification.objects.create(
            user=claim.claimant,
            type=notification_type,
            title=f'Claim {claim.status.title()}',
            message=f'Your claim for "{claim.found_item.title}" has been {claim.status}.',
            link=f'/claims/{claim.id}',
            claim=claim,
        )

        # If approved, mark items as resolved
        if claim.status == 'approved':
            claim.found_item.status = 'resolved'
            claim.found_item.save(update_fields=['status'])
            if claim.lost_item:
                claim.lost_item.status = 'resolved'
                claim.lost_item.save(update_fields=['status'])

        return Response(ClaimRequestSerializer(claim).data)
    except ClaimRequest.DoesNotExist:
        return Response({'error': 'Claim not found.'}, status=status.HTTP_404_NOT_FOUND)


# ========== Admin Dashboard Views ==========

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated, IsAdminUser])
def admin_statistics(request):
    """Get dashboard statistics."""
    from items.models import LostItem, FoundItem
    from matching.models import MatchRecord

    return Response({
        'total_users': User.objects.count(),
        'total_lost_items': LostItem.objects.count(),
        'total_found_items': FoundItem.objects.count(),
        'active_lost_items': LostItem.objects.filter(status='active').count(),
        'active_found_items': FoundItem.objects.filter(status='active').count(),
        'total_matches': MatchRecord.objects.count(),
        'pending_matches': MatchRecord.objects.filter(status='pending').count(),
        'total_claims': ClaimRequest.objects.count(),
        'pending_claims': ClaimRequest.objects.filter(status='pending').count(),
        'approved_claims': ClaimRequest.objects.filter(status='approved').count(),
        'rejected_claims': ClaimRequest.objects.filter(status='rejected').count(),
        'resolved_items': LostItem.objects.filter(status='resolved').count() + FoundItem.objects.filter(status='resolved').count(),
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated, IsAdminUser])
def admin_users(request):
    """List all users for admin."""
    from accounts.serializers import AdminUserSerializer
    users = User.objects.all().prefetch_related('lost_items', 'found_items')
    serializer = AdminUserSerializer(users, many=True)
    return Response(serializer.data)


@api_view(['PATCH'])
@permission_classes([permissions.IsAuthenticated, IsAdminUser])
def admin_update_user(request, user_id):
    """Admin: update user role or active status."""
    try:
        user = User.objects.get(id=user_id)
        if 'role' in request.data:
            user.role = request.data['role']
        if 'is_active' in request.data:
            user.is_active = request.data['is_active']
        user.save()
        from accounts.serializers import AdminUserSerializer
        return Response(AdminUserSerializer(user).data)
    except User.DoesNotExist:
        return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated, IsAdminUser])
def admin_all_matches(request):
    """Admin: list all matches."""
    from matching.models import MatchRecord
    from matching.serializers import MatchRecordSerializer
    matches = MatchRecord.objects.all().select_related('lost_item', 'found_item').prefetch_related(
        'lost_item__images', 'found_item__images'
    )
    serializer = MatchRecordSerializer(matches, many=True, context={'request': request})
    return Response(serializer.data)
