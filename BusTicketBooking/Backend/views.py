from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
import db

# ==================== PASSENGER VIEWS ====================
@api_view(['POST'])
def add_passenger_view(request):
    data = request.data
    required_fields = ['full_name', 'email', 'phone', 'gender', 'address', 'password']
    for field in required_fields:
        if field not in data:
            return Response({'error': f'Missing field: {field}'}, status=status.HTTP_400_BAD_REQUEST)
    
    # Check if email already exists
    existing = db.get_passenger_by_email(data['email'])
    if existing:
        return Response({'error': 'Email already registered'}, status=status.HTTP_400_BAD_REQUEST)
        
    try:
        passenger_id = db.add_passenger(data)
        new_passenger = db.get_passenger(passenger_id)
        return Response(new_passenger, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def list_passengers_view(request):
    try:
        passengers = db.get_passengers()
        return Response(passengers, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PUT'])
def update_passenger_view(request, id):
    data = request.data
    required_fields = ['full_name', 'email', 'phone', 'gender', 'address', 'password']
    for field in required_fields:
        if field not in data:
            return Response({'error': f'Missing field: {field}'}, status=status.HTTP_400_BAD_REQUEST)
            
    try:
        updated = db.update_passenger(id, data)
        if updated:
            updated_passenger = db.get_passenger(id)
            return Response(updated_passenger, status=status.HTTP_200_OK)
        return Response({'error': 'Passenger not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def delete_passenger_view(request, id):
    try:
        deleted = db.delete_passenger(id)
        if deleted:
            return Response({'message': 'Passenger deleted successfully'}, status=status.HTTP_200_OK)
        return Response({'error': 'Passenger not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['POST'])
def passenger_login_view(request):
    data = request.data
    email = data.get('email')
    password = data.get('password')
    if not email or not password:
        return Response({'error': 'Email and password are required'}, status=status.HTTP_400_BAD_REQUEST)
        
    passenger = db.get_passenger_by_email(email)
    if passenger and passenger['password'] == password:
        return Response(passenger, status=status.HTTP_200_OK)
    return Response({'error': 'Invalid email or password'}, status=status.HTTP_401_UNAUTHORIZED)


# ==================== BUS VIEWS ====================
@api_view(['POST'])
def add_bus_view(request):
    data = request.data
    required_fields = ['bus_name', 'bus_number', 'bus_type', 'total_seats', 'operator_name']
    for field in required_fields:
        if field not in data:
            return Response({'error': f'Missing field: {field}'}, status=status.HTTP_400_BAD_REQUEST)
            
    try:
        bus_id = db.add_bus(data)
        new_bus = db.get_bus(bus_id)
        return Response(new_bus, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def list_buses_view(request):
    try:
        buses = db.get_buses()
        return Response(buses, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PUT'])
def update_bus_view(request, id):
    data = request.data
    required_fields = ['bus_name', 'bus_number', 'bus_type', 'total_seats', 'operator_name']
    for field in required_fields:
        if field not in data:
            return Response({'error': f'Missing field: {field}'}, status=status.HTTP_400_BAD_REQUEST)
            
    try:
        updated = db.update_bus(id, data)
        if updated:
            updated_bus = db.get_bus(id)
            return Response(updated_bus, status=status.HTTP_200_OK)
        return Response({'error': 'Bus not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def delete_bus_view(request, id):
    try:
        deleted = db.delete_bus(id)
        if deleted:
            return Response({'message': 'Bus deleted successfully'}, status=status.HTTP_200_OK)
        return Response({'error': 'Bus not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


# ==================== ROUTE VIEWS ====================
@api_view(['POST'])
def add_route_view(request):
    data = request.data
    required_fields = ['bus_name', 'source', 'destination', 'departure_time', 'arrival_time', 'fare']
    for field in required_fields:
        if field not in data:
            return Response({'error': f'Missing field: {field}'}, status=status.HTTP_400_BAD_REQUEST)
            
    try:
        route_id = db.add_route(data)
        new_route = db.get_route(route_id)
        return Response(new_route, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def list_routes_view(request):
    try:
        routes = db.get_routes()
        return Response(routes, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PUT'])
def update_route_view(request, id):
    data = request.data
    required_fields = ['bus_name', 'source', 'destination', 'departure_time', 'arrival_time', 'fare']
    for field in required_fields:
        if field not in data:
            return Response({'error': f'Missing field: {field}'}, status=status.HTTP_400_BAD_REQUEST)
            
    try:
        updated = db.update_route(id, data)
        if updated:
            updated_route = db.get_route(id)
            return Response(updated_route, status=status.HTTP_200_OK)
        return Response({'error': 'Route not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def delete_route_view(request, id):
    try:
        deleted = db.delete_route(id)
        if deleted:
            return Response({'message': 'Route deleted successfully'}, status=status.HTTP_200_OK)
        return Response({'error': 'Route not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


# ==================== BOOKING VIEWS ====================
@api_view(['POST'])
def add_booking_view(request):
    data = request.data
    required_fields = ['passenger_name', 'bus_name', 'source', 'destination', 'journey_date', 'seat_number', 'ticket_price', 'booking_status']
    for field in required_fields:
        if field not in data:
            return Response({'error': f'Missing field: {field}'}, status=status.HTTP_400_BAD_REQUEST)
            
    try:
        booking_id = db.add_booking(data)
        new_booking = db.get_booking(booking_id)
        return Response(new_booking, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def list_bookings_view(request):
    try:
        bookings = db.get_bookings()
        return Response(bookings, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PUT'])
def update_booking_view(request, id):
    data = request.data
    required_fields = ['passenger_name', 'bus_name', 'source', 'destination', 'journey_date', 'seat_number', 'ticket_price', 'booking_status']
    for field in required_fields:
        if field not in data:
            return Response({'error': f'Missing field: {field}'}, status=status.HTTP_400_BAD_REQUEST)
            
    try:
        updated = db.update_booking(id, data)
        if updated:
            updated_booking = db.get_booking(id)
            return Response(updated_booking, status=status.HTTP_200_OK)
        return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def delete_booking_view(request, id):
    try:
        deleted = db.delete_booking(id)
        if deleted:
            return Response({'message': 'Booking deleted successfully'}, status=status.HTTP_200_OK)
        return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


# ==================== PAYMENT VIEWS ====================
@api_view(['POST'])
def add_payment_view(request):
    data = request.data
    required_fields = ['booking_id', 'passenger_name', 'amount', 'payment_method', 'payment_status', 'transaction_id']
    for field in required_fields:
        if field not in data:
            return Response({'error': f'Missing field: {field}'}, status=status.HTTP_400_BAD_REQUEST)
            
    try:
        payment_id = db.add_payment(data)
        new_payment = db.get_payment(payment_id)
        return Response(new_payment, status=status.HTTP_201_CREATED)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
def list_payments_view(request):
    try:
        payments = db.get_payments()
        return Response(payments, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['PUT'])
def update_payment_view(request, id):
    data = request.data
    required_fields = ['booking_id', 'passenger_name', 'amount', 'payment_method', 'payment_status', 'transaction_id']
    for field in required_fields:
        if field not in data:
            return Response({'error': f'Missing field: {field}'}, status=status.HTTP_400_BAD_REQUEST)
            
    try:
        updated = db.update_payment(id, data)
        if updated:
            updated_payment = db.get_payment(id)
            return Response(updated_payment, status=status.HTTP_200_OK)
        return Response({'error': 'Payment not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

@api_view(['DELETE'])
def delete_payment_view(request, id):
    try:
        deleted = db.delete_payment(id)
        if deleted:
            return Response({'message': 'Payment deleted successfully'}, status=status.HTTP_200_OK)
        return Response({'error': 'Payment not found'}, status=status.HTTP_404_NOT_FOUND)
    except Exception as e:
        return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)
