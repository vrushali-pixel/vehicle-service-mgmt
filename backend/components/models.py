from django.db import models

class Component(models.Model):
    COMPONENT_TYPE_CHOICES = [
        ('part', 'Spare Part'),
        ('service', 'Service / Labor'),
    ]

    name = models.CharField(max_length=200)
    component_type = models.CharField(max_length=20, choices=COMPONENT_TYPE_CHOICES, default='part')
    description = models.TextField(blank=True)
    purchase_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    repair_price = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    stock_quantity = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.name} ({self.component_type})"

    class Meta:
        ordering = ['-created_at']
