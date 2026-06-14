from rest_framework import serializers
from .models import Payment
from vehicles.serializers import VehicleSerializer

class PaymentSerializer(serializers.ModelSerializer):
    vehicle_detail = VehicleSerializer(source='vehicle', read_only=True)

    class Meta:
        model = Payment
        fields = '__all__'
        read_only_fields = ['created_at']
