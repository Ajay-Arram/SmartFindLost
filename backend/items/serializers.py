from rest_framework import serializers
from .models import LostItem, FoundItem, ItemImage


class ItemImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ItemImage
        fields = ['id', 'image', 'is_primary', 'created_at']
        read_only_fields = ['id', 'created_at']


class LostItemSerializer(serializers.ModelSerializer):
    images = ItemImageSerializer(many=True, read_only=True)
    uploaded_images = serializers.ListField(
        child=serializers.ImageField(), write_only=True, required=False
    )
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = LostItem
        fields = ['id', 'user', 'user_name', 'title', 'category', 'description', 'color',
                  'date_lost', 'location_name', 'city', 'area', 'latitude', 'longitude',
                  'contact_preference', 'status', 'images', 'uploaded_images',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'status', 'created_at', 'updated_at']

    def get_user_name(self, obj):
        return obj.user.get_full_name() or obj.user.username

    def create(self, validated_data):
        images_data = validated_data.pop('uploaded_images', [])
        validated_data['user'] = self.context['request'].user
        item = LostItem.objects.create(**validated_data)
        for i, image in enumerate(images_data[:5]):  # Max 5 images
            ItemImage.objects.create(lost_item=item, image=image, is_primary=(i == 0))
        return item

    def update(self, instance, validated_data):
        images_data = validated_data.pop('uploaded_images', [])
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if images_data:
            for i, image in enumerate(images_data[:5]):
                ItemImage.objects.create(
                    lost_item=instance, image=image,
                    is_primary=(not instance.images.filter(is_primary=True).exists() and i == 0)
                )
        return instance


class LostItemListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""
    primary_image = serializers.SerializerMethodField()
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = LostItem
        fields = ['id', 'title', 'category', 'color', 'date_lost', 'city', 'area',
                  'status', 'primary_image', 'user_name', 'created_at']

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        if img:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(img.image.url)
            return img.image.url
        return None

    def get_user_name(self, obj):
        return obj.user.get_full_name() or obj.user.username


class FoundItemSerializer(serializers.ModelSerializer):
    images = ItemImageSerializer(many=True, read_only=True)
    uploaded_images = serializers.ListField(
        child=serializers.ImageField(), write_only=True, required=False
    )
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = FoundItem
        fields = ['id', 'user', 'user_name', 'title', 'category', 'description', 'color',
                  'date_found', 'location_name', 'city', 'area', 'latitude', 'longitude',
                  'contact_preference', 'status', 'images', 'uploaded_images',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'status', 'created_at', 'updated_at']

    def get_user_name(self, obj):
        return obj.user.get_full_name() or obj.user.username

    def create(self, validated_data):
        images_data = validated_data.pop('uploaded_images', [])
        validated_data['user'] = self.context['request'].user
        item = FoundItem.objects.create(**validated_data)
        for i, image in enumerate(images_data[:5]):
            ItemImage.objects.create(found_item=item, image=image, is_primary=(i == 0))
        return item

    def update(self, instance, validated_data):
        images_data = validated_data.pop('uploaded_images', [])
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if images_data:
            for i, image in enumerate(images_data[:5]):
                ItemImage.objects.create(
                    found_item=instance, image=image,
                    is_primary=(not instance.images.filter(is_primary=True).exists() and i == 0)
                )
        return instance


class FoundItemListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""
    primary_image = serializers.SerializerMethodField()
    user_name = serializers.SerializerMethodField()

    class Meta:
        model = FoundItem
        fields = ['id', 'title', 'category', 'color', 'date_found', 'city', 'area',
                  'status', 'primary_image', 'user_name', 'created_at']

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        if img:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(img.image.url)
            return img.image.url
        return None

    def get_user_name(self, obj):
        return obj.user.get_full_name() or obj.user.username
