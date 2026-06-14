from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Issue, IssueComponent
from .serializers import IssueSerializer, IssueCreateSerializer, IssueComponentSerializer

class IssueViewSet(viewsets.ModelViewSet):
    queryset = Issue.objects.select_related('vehicle').prefetch_related('issue_components__component').all()
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'description', 'vehicle__vehicle_number']
    ordering_fields = ['created_at', 'status']

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return IssueCreateSerializer
        return IssueSerializer

    @action(detail=True, methods=['post'])
    def add_component(self, request, pk=None):
        issue = self.get_object()
        serializer = IssueComponentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(issue=issue)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=True, methods=['delete'], url_path='remove_component/(?P<comp_id>[^/.]+)')
    def remove_component(self, request, pk=None, comp_id=None):
        try:
            ic = IssueComponent.objects.get(id=comp_id, issue_id=pk)
            ic.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        except IssueComponent.DoesNotExist:
            return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['get'])
    def calculate_price(self, request, pk=None):
        issue = self.get_object()
        parts_cost = sum(ic.subtotal() for ic in issue.issue_components.all())
        total = float(parts_cost) + float(issue.labor_cost)
        return Response({
            'issue_id': issue.id,
            'parts_cost': parts_cost,
            'labor_cost': issue.labor_cost,
            'total_cost': total,
        })
