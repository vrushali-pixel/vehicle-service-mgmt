from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from .models import Component

class ComponentModelTest(TestCase):
    def test_create_component(self):
        c = Component.objects.create(name='Brake Pad', component_type='part', purchase_price=500, stock_quantity=10)
        self.assertEqual(str(c), 'Brake Pad (part)')
        self.assertEqual(c.purchase_price, 500)

    def test_default_type_is_part(self):
        c = Component.objects.create(name='Oil Filter')
        self.assertEqual(c.component_type, 'part')


class ComponentAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        Component.objects.create(name='Brake Pad', component_type='part', purchase_price=500, stock_quantity=5)
        Component.objects.create(name='Oil Change', component_type='service', repair_price=300)

    def test_list_components(self):
        response = self.client.get('/api/components/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_component(self):
        data = {'name': 'Air Filter', 'component_type': 'part', 'purchase_price': '200.00', 'stock_quantity': 8}
        response = self.client.post('/api/components/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['name'], 'Air Filter')

    def test_filter_parts_only(self):
        response = self.client.get('/api/components/parts/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        for item in response.data:
            self.assertEqual(item['component_type'], 'part')

    def test_filter_services_only(self):
        response = self.client.get('/api/components/services/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        for item in response.data:
            self.assertEqual(item['component_type'], 'service')
