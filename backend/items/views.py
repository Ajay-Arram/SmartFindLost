from rest_framework import viewsets, permissions, status, filters
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from django.db.models import Q
from math import radians, cos, sin, asin, sqrt
from .models import LostItem, FoundItem, ItemImage
from .serializers import (
    LostItemSerializer, LostItemListSerializer,
    FoundItemSerializer, FoundItemListSerializer, ItemImageSerializer,
)


class IsOwnerOrReadOnly(permissions.BasePermission):
    """Only allow the item owner to edit/delete."""
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.user == request.user


class LostItemViewSet(viewsets.ModelViewSet):
    """CRUD for lost item reports."""
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'city', 'area', 'category']
    ordering_fields = ['created_at', 'date_lost']

    def get_queryset(self):
        qs = LostItem.objects.select_related('user').prefetch_related('images')
        # Filters
        category = self.request.query_params.get('category')
        city = self.request.query_params.get('city')
        color = self.request.query_params.get('color')
        status_filter = self.request.query_params.get('status')
        date_from = self.request.query_params.get('date_from')
        date_to = self.request.query_params.get('date_to')
        my_items = self.request.query_params.get('my_items')

        if category:
            qs = qs.filter(category=category)
        if city:
            qs = qs.filter(city__icontains=city)
        if color:
            qs = qs.filter(color=color)
        if status_filter:
            qs = qs.filter(status=status_filter)
        else:
            qs = qs.exclude(status='withdrawn')
        if date_from:
            qs = qs.filter(date_lost__gte=date_from)
        if date_to:
            qs = qs.filter(date_lost__lte=date_to)
        if my_items and self.request.user.is_authenticated:
            qs = qs.filter(user=self.request.user)
        return qs

    def get_serializer_class(self):
        if self.action == 'list':
            return LostItemListSerializer
        return LostItemSerializer

    def perform_destroy(self, instance):
        # Soft-delete: mark as withdrawn
        instance.status = 'withdrawn'
        instance.save()

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def upload_image(self, request, pk=None):
        """Upload additional image to lost item."""
        item = self.get_object()
        if item.user != request.user:
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        if item.images.count() >= 5:
            return Response({'error': 'Maximum 5 images allowed.'}, status=status.HTTP_400_BAD_REQUEST)
        image = request.FILES.get('image')
        if not image:
            return Response({'error': 'No image provided.'}, status=status.HTTP_400_BAD_REQUEST)
        img = ItemImage.objects.create(
            lost_item=item, image=image,
            is_primary=not item.images.filter(is_primary=True).exists()
        )
        return Response(ItemImageSerializer(img).data, status=status.HTTP_201_CREATED)


class FoundItemViewSet(viewsets.ModelViewSet):
    """CRUD for found item reports."""
    parser_classes = [MultiPartParser, FormParser, JSONParser]
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'city', 'area', 'category']
    ordering_fields = ['created_at', 'date_found']

    def get_queryset(self):
        qs = FoundItem.objects.select_related('user').prefetch_related('images')
        category = self.request.query_params.get('category')
        city = self.request.query_params.get('city')
        color = self.request.query_params.get('color')
        status_filter = self.request.query_params.get('status')
        date_from = self.request.query_params.get('date_from')
        date_to = self.request.query_params.get('date_to')
        my_items = self.request.query_params.get('my_items')

        if category:
            qs = qs.filter(category=category)
        if city:
            qs = qs.filter(city__icontains=city)
        if color:
            qs = qs.filter(color=color)
        if status_filter:
            qs = qs.filter(status=status_filter)
        else:
            qs = qs.exclude(status='withdrawn')
        if date_from:
            qs = qs.filter(date_found__gte=date_from)
        if date_to:
            qs = qs.filter(date_found__lte=date_to)
        if my_items and self.request.user.is_authenticated:
            qs = qs.filter(user=self.request.user)
        return qs

    def get_serializer_class(self):
        if self.action == 'list':
            return FoundItemListSerializer
        return FoundItemSerializer

    def perform_destroy(self, instance):
        instance.status = 'withdrawn'
        instance.save()

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def upload_image(self, request, pk=None):
        """Upload additional image to found item."""
        item = self.get_object()
        if item.user != request.user:
            return Response({'error': 'Permission denied.'}, status=status.HTTP_403_FORBIDDEN)
        if item.images.count() >= 5:
            return Response({'error': 'Maximum 5 images allowed.'}, status=status.HTTP_400_BAD_REQUEST)
        image = request.FILES.get('image')
        if not image:
            return Response({'error': 'No image provided.'}, status=status.HTTP_400_BAD_REQUEST)
        img = ItemImage.objects.create(
            found_item=item, image=image,
            is_primary=not item.images.filter(is_primary=True).exists()
        )
        return Response(ItemImageSerializer(img).data, status=status.HTTP_201_CREATED)


def haversine(lat1, lon1, lat2, lon2):
    """Calculate the great circle distance in km between two points."""
    lat1, lon1, lat2, lon2 = map(radians, [lat1, lon1, lat2, lon2])
    dlat = lat2 - lat1
    dlon = lon2 - lon1
    a = sin(dlat / 2) ** 2 + cos(lat1) * cos(lat2) * sin(dlon / 2) ** 2
    c = 2 * asin(sqrt(a))
    return 6371 * c  # Earth radius in km


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def nearby_items(request):
    """Find items near a given location."""
    try:
        lat = float(request.query_params.get('lat', 0))
        lon = float(request.query_params.get('lon', 0))
        radius = float(request.query_params.get('radius', 10))  # km
        item_type = request.query_params.get('type', 'all')  # lost, found, all
    except (TypeError, ValueError):
        return Response({'error': 'Invalid parameters.'}, status=status.HTTP_400_BAD_REQUEST)

    from django.conf import settings
    radius = min(radius, settings.MAX_SEARCH_RADIUS_KM)

    results = []

    if item_type in ('lost', 'all'):
        for item in LostItem.objects.filter(
            status='active', latitude__isnull=False, longitude__isnull=False
        ).select_related('user').prefetch_related('images'):
            dist = haversine(lat, lon, item.latitude, item.longitude)
            if dist <= radius:
                data = LostItemListSerializer(item, context={'request': request}).data
                data['distance_km'] = round(dist, 2)
                data['item_type'] = 'lost'
                results.append(data)

    if item_type in ('found', 'all'):
        for item in FoundItem.objects.filter(
            status='active', latitude__isnull=False, longitude__isnull=False
        ).select_related('user').prefetch_related('images'):
            dist = haversine(lat, lon, item.latitude, item.longitude)
            if dist <= radius:
                data = FoundItemListSerializer(item, context={'request': request}).data
                data['distance_km'] = round(dist, 2)
                data['item_type'] = 'found'
                results.append(data)

    results.sort(key=lambda x: x['distance_km'])
    return Response({'results': results, 'count': len(results), 'radius_km': radius})
