from django.db import models
from vehicles.models import Vehicle
from components.models import Component

class Issue(models.Model):
    RESOLUTION_TYPE_CHOICES = [
        ('new_part', 'New Part'),
        ('repair', 'Repair Service'),
        ('both', 'New Part + Repair'),
    ]
    STATUS_CHOICES = [
        ('open', 'Open'),
        ('in_progress', 'In Progress'),
        ('resolved', 'Resolved'),
    ]

    vehicle = models.ForeignKey(Vehicle, on_delete=models.CASCADE, related_name='issues')
    title = models.CharField(max_length=200)
    description = models.TextField()
    resolution_type = models.CharField(max_length=20, choices=RESOLUTION_TYPE_CHOICES, default='repair')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='open')
    labor_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.title} - {self.vehicle.vehicle_number}"

    class Meta:
        ordering = ['-created_at']


class IssueComponent(models.Model):
    issue = models.ForeignKey(Issue, on_delete=models.CASCADE, related_name='issue_components')
    component = models.ForeignKey(Component, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)

    def subtotal(self):
        return self.quantity * self.unit_price

    def __str__(self):
        return f"{self.component.name} x{self.quantity}"
