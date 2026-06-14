from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from vehicles.models import Vehicle
from components.models import Component
from .models import Issue, IssueComponent

class IssueModelTest(TestCase):
    def setUp(self):
        self.vehicle = Vehicle.objects.create(owner_name='Test', vehicle_number='UP01A1111', make='Ford', model='Figo', year=2018)
        self.component = Component.objects.create(name='Brake Pad', component_type='part', purchase_price=600)

    def test_create_issue(self):
        issue = Issue.objects.create(vehicle=self.vehicle, title='Brake noise', description='Squeaking', labor_cost=200)
        self.assertEqual(issue.status, 'open')

    def test_issue_component_subtotal(self):
        issue = Issue.objects.create(vehicle=self.vehicle, title='Test', description='Desc')
        ic = IssueComponent.objects.create(issue=issue, component=self.component, quantity=2, unit_price=600)
        self.assertEqual(ic.subtotal(), 1200)


class IssueAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.vehicle = Vehicle.objects.create(owner_name='API User', vehicle_number='GJ01XX9999', make='Tata', model='Nexon', year=2023)
        self.component = Component.objects.create(name='Oil Filter', component_type='part', purchase_price=250)

    def test_create_issue(self):
        data = {'vehicle': self.vehicle.id, 'title': 'Engine noise', 'description': 'Loud knocking', 'labor_cost': '500.00'}
        response = self.client.post('/api/issues/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_price_calculation(self):
        issue = Issue.objects.create(vehicle=self.vehicle, title='Test', description='Test', labor_cost=300)
        IssueComponent.objects.create(issue=issue, component=self.component, quantity=2, unit_price=250)
        response = self.client.get(f'/api/issues/{issue.id}/calculate_price/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(float(response.data['total_cost']), 800.0)
