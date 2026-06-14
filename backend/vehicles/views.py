from rest_framework import viewsets, filters
from .models import Vehicle
from .serializers import VehicleSerializer

class VehicleViewSet(viewsets.ModelViewSet):
    queryset = Vehicle.objects.all()
    serializer_class = VehicleSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['owner_name', 'vehicle_number', 'make', 'model']
    ordering_fields = ['created_at', 'status', 'owner_name']
