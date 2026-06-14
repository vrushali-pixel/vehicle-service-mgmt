from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Sum
from django.db.models.functions import TruncDate, TruncMonth, TruncYear
from django.utils import timezone
from datetime import datetime, timedelta
from .models import Payment
from .serializers import PaymentSerializer

class PaymentViewSet(viewsets.ModelViewSet):
    queryset = Payment.objects.select_related('vehicle').all()
    serializer_class = PaymentSerializer

    @action(detail=True, methods=['post'])
    def simulate_payment(self, request, pk=None):
        payment = self.get_object()
        if payment.status == 'paid':
            return Response({'error': 'Payment already completed'}, status=status.HTTP_400_BAD_REQUEST)
        payment.status = 'paid'
        payment.payment_method = request.data.get('payment_method', 'cash')
        payment.paid_at = timezone.now()
        payment.save()

        payment.vehicle.status = 'delivered'
        payment.vehicle.save()

        serializer = self.get_serializer(payment)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def revenue_daily(self, request):
        days = int(request.query_params.get('days', 30))
        since = timezone.now() - timedelta(days=days)

        data = (
            Payment.objects
            .filter(status='paid', paid_at__gte=since)
            .annotate(date=TruncDate('paid_at'))
            .values('date')
            .annotate(revenue=Sum('amount'))
            .order_by('date')
        )

        return Response([
            {'date': str(d['date']), 'revenue': float(d['revenue'])}
            for d in data
        ])

    @action(detail=False, methods=['get'])
    def revenue_monthly(self, request):
        year = int(request.query_params.get('year', timezone.now().year))

        data = (
            Payment.objects
            .filter(status='paid', paid_at__year=year)
            .annotate(month=TruncMonth('paid_at'))
            .values('month')
            .annotate(revenue=Sum('amount'))
            .order_by('month')
        )

        return Response([
            {'month': d['month'].strftime('%Y-%m'), 'revenue': float(d['revenue'])}
            for d in data
        ])

    @action(detail=False, methods=['get'])
    def revenue_yearly(self, request):
        data = (
            Payment.objects
            .filter(status='paid')
            .annotate(year=TruncYear('paid_at'))
            .values('year')
            .annotate(revenue=Sum('amount'))
            .order_by('year')
        )

        return Response([
            {'year': d['year'].year, 'revenue': float(d['revenue'])}
            for d in data
        ])

    @action(detail=False, methods=['get'])
    def summary(self, request):
        today = timezone.now().date()
        month_start = today.replace(day=1)

        return Response({
            'total_revenue': float(
                Payment.objects.filter(status='paid').aggregate(Sum('amount'))['amount__sum'] or 0
            ),
            'today_revenue': float(
                Payment.objects.filter(status='paid', paid_at__date=today).aggregate(Sum('amount'))['amount__sum'] or 0
            ),
            'month_revenue': float(
                Payment.objects.filter(status='paid', paid_at__date__gte=month_start).aggregate(Sum('amount'))['amount__sum'] or 0
            ),
            'pending_payments': Payment.objects.filter(status='pending').count(),
        })