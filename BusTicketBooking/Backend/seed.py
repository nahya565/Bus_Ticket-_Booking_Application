import db

def seed():
    print("Initializing Database tables...")
    db.init_db()
    
    # 1. Seed Passenger
    passenger_data = {
        "passenger_id": 101,
        "full_name": "Rahul Sharma",
        "email": "rahul@gmail.com",
        "phone": "9876543210",
        "gender": "Male",
        "address": "Hyderabad",
        "password": "rahul123"
    }
    try:
        pid = db.add_passenger(passenger_data)
        print(f"Seeded Passenger: {passenger_data['full_name']} (ID: {pid})")
    except Exception as e:
        print(f"Passenger already exists or failed: {e}")

    # 2. Seed Bus
    bus_data = {
        "bus_id": 201,
        "bus_name": "Orange Travels",
        "bus_number": "TS09AB1234",
        "bus_type": "AC Sleeper",
        "total_seats": 40,
        "operator_name": "Orange Travels"
    }
    try:
        bid = db.add_bus(bus_data)
        print(f"Seeded Bus: {bus_data['bus_name']} (ID: {bid})")
    except Exception as e:
        print(f"Bus already exists or failed: {e}")

    # 3. Seed Route
    route_data = {
        "route_id": 301,
        "bus_name": "Orange Travels",
        "source": "Hyderabad",
        "destination": "Bangalore",
        "departure_time": "21:00",
        "arrival_time": "06:00",
        "fare": 1200
    }
    try:
        rid = db.add_route(route_data)
        print(f"Seeded Route: {route_data['source']} to {route_data['destination']} (ID: {rid})")
    except Exception as e:
        print(f"Route already exists or failed: {e}")

    # 4. Seed Booking
    booking_data = {
        "booking_id": 401,
        "passenger_name": "Rahul Sharma",
        "bus_name": "Orange Travels",
        "source": "Hyderabad",
        "destination": "Bangalore",
        "journey_date": "2026-08-15",
        "seat_number": "A12",
        "ticket_price": 1200,
        "booking_status": "Confirmed"
    }
    try:
        bkid = db.add_booking(booking_data)
        print(f"Seeded Booking: {booking_data['passenger_name']} on {booking_data['bus_name']} (ID: {bkid})")
    except Exception as e:
        print(f"Booking already exists or failed: {e}")

    # 5. Seed Payment
    payment_data = {
        "payment_id": 501,
        "booking_id": 401,
        "passenger_name": "Rahul Sharma",
        "amount": 1200,
        "payment_method": "UPI",
        "payment_status": "Success",
        "transaction_id": "TXN987654321"
    }
    try:
        payid = db.add_payment(payment_data)
        print(f"Seeded Payment: ID {payid} for Booking ID {payment_data['booking_id']}")
    except Exception as e:
        print(f"Payment already exists or failed: {e}")

    print("Seeding completed successfully.")

if __name__ == '__main__':
    seed()
