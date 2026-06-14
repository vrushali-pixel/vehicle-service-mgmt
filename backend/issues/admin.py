from django.contrib import admin
from .models import Issue, IssueComponent
class IssueComponentInline(admin.TabularInline):
    model = IssueComponent
    extra = 0
@admin.register(Issue)
class IssueAdmin(admin.ModelAdmin):
    list_display = ['title', 'vehicle', 'status', 'labor_cost', 'created_at']
    list_filter = ['status', 'resolution_type']
    inlines = [IssueComponentInline]
