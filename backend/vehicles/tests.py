from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status
from .models import Vehicle

class VehicleModelTest(TestCase):
    def test_create_vehicle(self):
        v = Vehicle.objects.create(
            owner_name='Rahul Sharma', vehicle_number='MH12AB1234',
            make='Maruti', model='Swift', year=2020
        )
        self.assertEqual(v.status, 'pending')
        self.assertIn('MH12AB1234', str(v))

    def test_unique_vehicle_number(self):
        Vehicle.objects.create(owner_name='A', vehicle_number='DL01AA0001', make='Honda', model='City', year=2019)
        from django.db import IntegrityError
        with self.assertRaises(IntegrityError):
            Vehicle.objects.create(owner_name='B', vehicle_number='DL01AA0001', make='Honda', model='City', year=2020)


class VehicleAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.vehicle = Vehicle.objects.create(
            owner_name='Test User', vehicle_number='TN01AA9999',
            make='Toyota', model='Innova', year=2021
        )

    def test_list_vehicles(self):
        response = self.client.get('/api/vehicles/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_vehicle(self):
        data = {'owner_name': 'New User', 'vehicle_number': 'KA01BB5555', 'make': 'Hyundai', 'model': 'Creta', 'year': 2022}
        response = self.client.post('/api/vehicles/', data)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_update_status(self):
        url = f'/api/vehicles/{self.vehicle.id}/'
        response = self.client.patch(url, {'status': 'in_progress'})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'in_progress')
