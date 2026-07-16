import sqlite3
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / 'db.sqlite3'

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Passenger Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS passenger (
            passenger_id INTEGER PRIMARY KEY,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT NOT NULL,
            gender TEXT NOT NULL,
            address TEXT NOT NULL,
            password TEXT NOT NULL
        )
    ''')

    # Bus Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS bus (
            bus_id INTEGER PRIMARY KEY,
            bus_name TEXT NOT NULL,
            bus_number TEXT NOT NULL,
            bus_type TEXT NOT NULL,
            total_seats INTEGER NOT NULL,
            operator_name TEXT NOT NULL
        )
    ''')

    # Route Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS route (
            route_id INTEGER PRIMARY KEY,
            bus_name TEXT NOT NULL,
            source TEXT NOT NULL,
            destination TEXT NOT NULL,
            departure_time TEXT NOT NULL,
            arrival_time TEXT NOT NULL,
            fare REAL NOT NULL
        )
    ''')

    # Booking Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS booking (
            booking_id INTEGER PRIMARY KEY,
            passenger_name TEXT NOT NULL,
            bus_name TEXT NOT NULL,
            source TEXT NOT NULL,
            destination TEXT NOT NULL,
            journey_date TEXT NOT NULL,
            seat_number TEXT NOT NULL,
            ticket_price REAL NOT NULL,
            booking_status TEXT NOT NULL
        )
    ''')

    # Payment Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS payment (
            payment_id INTEGER PRIMARY KEY,
            booking_id INTEGER NOT NULL,
            passenger_name TEXT NOT NULL,
            amount REAL NOT NULL,
            payment_method TEXT NOT NULL,
            payment_status TEXT NOT NULL,
            transaction_id TEXT NOT NULL,
            FOREIGN KEY (booking_id) REFERENCES booking (booking_id)
        )
    ''')

    conn.commit()
    conn.close()

# Helper to convert sqlite3.Row to dict
def row_to_dict(row):
    if row is None:
        return None
    return dict(row)

# ==================== PASSENGER CRUD ====================
def add_passenger(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    
    # Check if passenger_id is provided, otherwise let SQLite auto-generate
    passenger_id = data.get('passenger_id')
    
    if passenger_id is not None:
        cursor.execute('''
            INSERT INTO passenger (passenger_id, full_name, email, phone, gender, address, password)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (passenger_id, data['full_name'], data['email'], data['phone'], data['gender'], data['address'], data['password']))
    else:
        cursor.execute('''
            INSERT INTO passenger (full_name, email, phone, gender, address, password)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (data['full_name'], data['email'], data['phone'], data['gender'], data['address'], data['password']))
        passenger_id = cursor.lastrowid

    conn.commit()
    conn.close()
    return passenger_id

def get_passengers():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM passenger')
    rows = cursor.fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def get_passenger(passenger_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM passenger WHERE passenger_id = ?', (passenger_id,))
    row = cursor.fetchone()
    conn.close()
    return row_to_dict(row)

def get_passenger_by_email(email):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM passenger WHERE email = ?', (email,))
    row = cursor.fetchone()
    conn.close()
    return row_to_dict(row)

def update_passenger(passenger_id, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        UPDATE passenger
        SET full_name = ?, email = ?, phone = ?, gender = ?, address = ?, password = ?
        WHERE passenger_id = ?
    ''', (data['full_name'], data['email'], data['phone'], data['gender'], data['address'], data['password'], passenger_id))
    conn.commit()
    rows_affected = cursor.rowcount
    conn.close()
    return rows_affected > 0

def delete_passenger(passenger_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM passenger WHERE passenger_id = ?', (passenger_id,))
    conn.commit()
    rows_affected = cursor.rowcount
    conn.close()
    return rows_affected > 0


# ==================== BUS CRUD ====================
def add_bus(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    bus_id = data.get('bus_id')
    
    if bus_id is not None:
        cursor.execute('''
            INSERT INTO bus (bus_id, bus_name, bus_number, bus_type, total_seats, operator_name)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (bus_id, data['bus_name'], data['bus_number'], data['bus_type'], data['total_seats'], data['operator_name']))
    else:
        cursor.execute('''
            INSERT INTO bus (bus_name, bus_number, bus_type, total_seats, operator_name)
            VALUES (?, ?, ?, ?, ?)
        ''', (data['bus_name'], data['bus_number'], data['bus_type'], data['total_seats'], data['operator_name']))
        bus_id = cursor.lastrowid

    conn.commit()
    conn.close()
    return bus_id

def get_buses():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM bus')
    rows = cursor.fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def get_bus(bus_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM bus WHERE bus_id = ?', (bus_id,))
    row = cursor.fetchone()
    conn.close()
    return row_to_dict(row)

def update_bus(bus_id, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        UPDATE bus
        SET bus_name = ?, bus_number = ?, bus_type = ?, total_seats = ?, operator_name = ?
        WHERE bus_id = ?
    ''', (data['bus_name'], data['bus_number'], data['bus_type'], data['total_seats'], data['operator_name'], bus_id))
    conn.commit()
    rows_affected = cursor.rowcount
    conn.close()
    return rows_affected > 0

def delete_bus(bus_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM bus WHERE bus_id = ?', (bus_id,))
    conn.commit()
    rows_affected = cursor.rowcount
    conn.close()
    return rows_affected > 0


# ==================== ROUTE CRUD ====================
def add_route(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    route_id = data.get('route_id')
    
    if route_id is not None:
        cursor.execute('''
            INSERT INTO route (route_id, bus_name, source, destination, departure_time, arrival_time, fare)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (route_id, data['bus_name'], data['source'], data['destination'], data['departure_time'], data['arrival_time'], data['fare']))
    else:
        cursor.execute('''
            INSERT INTO route (bus_name, source, destination, departure_time, arrival_time, fare)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (data['bus_name'], data['source'], data['destination'], data['departure_time'], data['arrival_time'], data['fare']))
        route_id = cursor.lastrowid

    conn.commit()
    conn.close()
    return route_id

def get_routes():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM route')
    rows = cursor.fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def get_route(route_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM route WHERE route_id = ?', (route_id,))
    row = cursor.fetchone()
    conn.close()
    return row_to_dict(row)

def update_route(route_id, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        UPDATE route
        SET bus_name = ?, source = ?, destination = ?, departure_time = ?, arrival_time = ?, fare = ?
        WHERE route_id = ?
    ''', (data['bus_name'], data['source'], data['destination'], data['departure_time'], data['arrival_time'], data['fare'], route_id))
    conn.commit()
    rows_affected = cursor.rowcount
    conn.close()
    return rows_affected > 0

def delete_route(route_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM route WHERE route_id = ?', (route_id,))
    conn.commit()
    rows_affected = cursor.rowcount
    conn.close()
    return rows_affected > 0


# ==================== BOOKING CRUD ====================
def add_booking(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    booking_id = data.get('booking_id')
    
    if booking_id is not None:
        cursor.execute('''
            INSERT INTO booking (booking_id, passenger_name, bus_name, source, destination, journey_date, seat_number, ticket_price, booking_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ''', (booking_id, data['passenger_name'], data['bus_name'], data['source'], data['destination'], data['journey_date'], data['seat_number'], data['ticket_price'], data['booking_status']))
    else:
        cursor.execute('''
            INSERT INTO booking (passenger_name, bus_name, source, destination, journey_date, seat_number, ticket_price, booking_status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (data['passenger_name'], data['bus_name'], data['source'], data['destination'], data['journey_date'], data['seat_number'], data['ticket_price'], data['booking_status']))
        booking_id = cursor.lastrowid

    conn.commit()
    conn.close()
    return booking_id

def get_bookings():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM booking')
    rows = cursor.fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def get_booking(booking_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM booking WHERE booking_id = ?', (booking_id,))
    row = cursor.fetchone()
    conn.close()
    return row_to_dict(row)

def update_booking(booking_id, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        UPDATE booking
        SET passenger_name = ?, bus_name = ?, source = ?, destination = ?, journey_date = ?, seat_number = ?, ticket_price = ?, booking_status = ?
        WHERE booking_id = ?
    ''', (data['passenger_name'], data['bus_name'], data['source'], data['destination'], data['journey_date'], data['seat_number'], data['ticket_price'], data['booking_status'], booking_id))
    conn.commit()
    rows_affected = cursor.rowcount
    conn.close()
    return rows_affected > 0

def delete_booking(booking_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM booking WHERE booking_id = ?', (booking_id,))
    conn.commit()
    rows_affected = cursor.rowcount
    conn.close()
    return rows_affected > 0


# ==================== PAYMENT CRUD ====================
def add_payment(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    payment_id = data.get('payment_id')
    
    if payment_id is not None:
        cursor.execute('''
            INSERT INTO payment (payment_id, booking_id, passenger_name, amount, payment_method, payment_status, transaction_id)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        ''', (payment_id, data['booking_id'], data['passenger_name'], data['amount'], data['payment_method'], data['payment_status'], data['transaction_id']))
    else:
        cursor.execute('''
            INSERT INTO payment (booking_id, passenger_name, amount, payment_method, payment_status, transaction_id)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (data['booking_id'], data['passenger_name'], data['amount'], data['payment_method'], data['payment_status'], data['transaction_id']))
        payment_id = cursor.lastrowid

    conn.commit()
    conn.close()
    return payment_id

def get_payments():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM payment')
    rows = cursor.fetchall()
    conn.close()
    return [row_to_dict(r) for r in rows]

def get_payment(payment_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM payment WHERE payment_id = ?', (payment_id,))
    row = cursor.fetchone()
    conn.close()
    return row_to_dict(row)

def update_payment(payment_id, data):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        UPDATE payment
        SET booking_id = ?, passenger_name = ?, amount = ?, payment_method = ?, payment_status = ?, transaction_id = ?
        WHERE payment_id = ?
    ''', (data['booking_id'], data['passenger_name'], data['amount'], data['payment_method'], data['payment_status'], data['transaction_id'], payment_id))
    conn.commit()
    rows_affected = cursor.rowcount
    conn.close()
    return rows_affected > 0

def delete_payment(payment_id):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM payment WHERE payment_id = ?', (payment_id,))
    conn.commit()
    rows_affected = cursor.rowcount
    conn.close()
    return rows_affected > 0

# Run init_db to ensure database is created immediately when db is imported.
init_db()
