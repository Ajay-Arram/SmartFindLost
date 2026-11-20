from rest_framework import serializers
from .models import MatchRecord


class MatchRecordSerializer(serializers.ModelSerializer):
    lost_item_title = serializers.CharField(source='lost_item.title', read_only=True)
    found_item_title = serializers.CharField(source='found_item.title', read_only=True)
    lost_item_image = serializers.SerializerMethodField()
    found_item_image = serializers.SerializerMethodField()
    lost_item_city = serializers.CharField(source='lost_item.city', read_only=True)
    found_item_city = serializers.CharField(source='found_item.city', read_only=True)
    lost_item_category = serializers.CharField(source='lost_item.category', read_only=True)
    found_item_category = serializers.CharField(source='found_item.category', read_only=True)

    class Meta:
        model = MatchRecord
        fields = ['id', 'lost_item', 'found_item', 'lost_item_title', 'found_item_title',
                  'lost_item_image', 'found_item_image', 'lost_item_city', 'found_item_city',
                  'lost_item_category', 'found_item_category',
                  'overall_score', 'image_score', 'category_score', 'color_score',
                  'description_score', 'location_score', 'status',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'lost_item', 'found_item', 'overall_score', 'image_score',
                           'category_score', 'color_score', 'description_score', 'location_score',
                           'created_at', 'updated_at']

    def _get_primary_image(self, item, request):
        img = item.images.filter(is_primary=True).first() or item.images.first()
        if img and request:
            return request.build_absolute_uri(img.image.url)
        elif img:
            return img.image.url
        return None

    def get_lost_item_image(self, obj):
        return self._get_primary_image(obj.lost_item, self.context.get('request'))

    def get_found_item_image(self, obj):
        return self._get_primary_image(obj.found_item, self.context.get('request'))


class MatchResponseSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=['accept', 'reject'])
