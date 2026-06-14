from rest_framework import viewsets, filters
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import Component
from .serializers import ComponentSerializer

class ComponentViewSet(viewsets.ModelViewSet):
    queryset = Component.objects.all()
    serializer_class = ComponentSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'description', 'component_type']
    ordering_fields = ['name', 'purchase_price', 'repair_price', 'created_at']

    @action(detail=False, methods=['get'])
    def parts(self, request):
        parts = self.queryset.filter(component_type='part')
        serializer = self.get_serializer(parts, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def services(self, request):
        services = self.queryset.filter(component_type='service')
        serializer = self.get_serializer(services, many=True)
        return Response(serializer.data)
