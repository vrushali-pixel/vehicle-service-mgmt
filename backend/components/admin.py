from django.contrib import admin
from .models import Component
@admin.register(Component)
class ComponentAdmin(admin.ModelAdmin):
    list_display = ['name', 'component_type', 'purchase_price', 'repair_price', 'stock_quantity']
    list_filter = ['component_type']
    search_fields = ['name']
