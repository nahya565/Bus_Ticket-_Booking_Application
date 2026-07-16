from django.urls import path
import views

urlpatterns = [
    # Passenger Management APIs
    path('passengers/add/', views.add_passenger_view, name='add_passenger'),
    path('passengers/', views.list_passengers_view, name='list_passengers'),
    path('passengers/update/<int:id>/', views.update_passenger_view, name='update_passenger'),
    path('passengers/delete/<int:id>/', views.delete_passenger_view, name='delete_passenger'),
    path('passengers/login/', views.passenger_login_view, name='passenger_login'),

    # Bus Management APIs
    path('buses/add/', views.add_bus_view, name='add_bus'),
    path('buses/', views.list_buses_view, name='list_buses'),
    path('buses/update/<int:id>/', views.update_bus_view, name='update_bus'),
    path('buses/delete/<int:id>/', views.delete_bus_view, name='delete_bus'),

    # Route & Schedule Management APIs
    path('routes/add/', views.add_route_view, name='add_route'),
    path('routes/', views.list_routes_view, name='list_routes'),
    path('routes/update/<int:id>/', views.update_route_view, name='update_route'),
    path('routes/delete/<int:id>/', views.delete_route_view, name='delete_route'),

    # Ticket Booking Management APIs
    path('bookings/add/', views.add_booking_view, name='add_booking'),
    path('bookings/', views.list_bookings_view, name='list_bookings'),
    path('bookings/update/<int:id>/', views.update_booking_view, name='update_booking'),
    path('bookings/delete/<int:id>/', views.delete_booking_view, name='delete_booking'),

    # Payment Management APIs
    path('payments/add/', views.add_payment_view, name='add_payment'),
    path('payments/', views.list_payments_view, name='list_payments'),
    path('payments/update/<int:id>/', views.update_payment_view, name='update_payment'),
    path('payments/delete/<int:id>/', views.delete_payment_view, name='delete_payment'),
]
