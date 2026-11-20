from rest_framework import serializers
from .models import ClaimRequest, AdminAction


class ClaimRequestSerializer(serializers.ModelSerializer):
    claimant_name = serializers.SerializerMethodField()
    found_item_title = serializers.CharField(source='found_item.title', read_only=True)
    lost_item_title = serializers.SerializerMethodField()

    class Meta:
        model = ClaimRequest
        fields = ['id', 'claimant', 'claimant_name', 'found_item', 'found_item_title',
                  'lost_item', 'lost_item_title', 'match', 'description_proof',
                  'additional_info', 'proof_image', 'status', 'admin_notes',
                  'created_at', 'updated_at']
        read_only_fields = ['id', 'claimant', 'status', 'admin_notes', 'created_at', 'updated_at']

    def get_claimant_name(self, obj):
        return obj.claimant.get_full_name() or obj.claimant.username

    def get_lost_item_title(self, obj):
        return obj.lost_item.title if obj.lost_item else None

    def create(self, validated_data):
        validated_data['claimant'] = self.context['request'].user
        return super().create(validated_data)


class ClaimStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=['under_review', 'approved', 'rejected', 'disputed'])
    admin_notes = serializers.CharField(required=False, allow_blank=True)


class AdminActionSerializer(serializers.ModelSerializer):
    admin_name = serializers.SerializerMethodField()

    class Meta:
        model = AdminAction
        fields = ['id', 'admin', 'admin_name', 'action_type', 'description',
                  'target_user', 'claim', 'created_at']
        read_only_fields = ['id', 'admin', 'created_at']

    def get_admin_name(self, obj):
        return obj.admin.get_full_name() or obj.admin.username
