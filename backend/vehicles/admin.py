from django.contrib import admin
from .models import Vehicle
@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ['vehicle_number', 'owner_name', 'make', 'model', 'year', 'status']
    list_filter = ['status', 'make']
    search_fields = ['vehicle_number', 'owner_name']
