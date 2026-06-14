from rest_framework import serializers
from .models import Issue, IssueComponent
from components.serializers import ComponentSerializer

class IssueComponentSerializer(serializers.ModelSerializer):
    component_detail = ComponentSerializer(source='component', read_only=True)
    subtotal = serializers.SerializerMethodField()

    class Meta:
        model = IssueComponent
        fields = ['id', 'component', 'component_detail', 'quantity', 'unit_price', 'subtotal']

    def get_subtotal(self, obj):
        return obj.subtotal()


class IssueSerializer(serializers.ModelSerializer):
    issue_components = IssueComponentSerializer(many=True, read_only=True)
    total_parts_cost = serializers.SerializerMethodField()
    total_cost = serializers.SerializerMethodField()
    vehicle_number = serializers.CharField(source='vehicle.vehicle_number', read_only=True)

    class Meta:
        model = Issue
        fields = [
            'id', 'vehicle', 'vehicle_number', 'title', 'description',
            'resolution_type', 'status', 'labor_cost',
            'issue_components', 'total_parts_cost', 'total_cost',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['created_at', 'updated_at']

    def get_total_parts_cost(self, obj):
        return sum(ic.subtotal() for ic in obj.issue_components.all())

    def get_total_cost(self, obj):
        parts = sum(ic.subtotal() for ic in obj.issue_components.all())
        return float(parts) + float(obj.labor_cost)


class IssueCreateSerializer(serializers.ModelSerializer):
    components = serializers.ListField(write_only=True, required=False)

    class Meta:
        model = Issue
        fields = ['id', 'vehicle', 'title', 'description', 'resolution_type',
                  'status', 'labor_cost', 'components']

    def create(self, validated_data):
        components_data = validated_data.pop('components', [])
        issue = Issue.objects.create(**validated_data)
        for comp in components_data:
            IssueComponent.objects.create(
                issue=issue,
                component_id=comp['component_id'],
                quantity=comp.get('quantity', 1),
                unit_price=comp['unit_price']
            )
        return issue
