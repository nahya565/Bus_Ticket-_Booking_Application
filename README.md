# Bus Ticket Booking Application

A premium, full-stack online bus reservation system developed using **Django REST Framework (DRF)** for the backend APIs and a responsive, glassmorphic **HTML5, CSS3, and JavaScript (ES6)** frontend. Data is stored locally in an **SQLite** database. The frontend communicates with the backend asynchronously using the **Fetch API**.

---

## 🚀 Key Features

### 👤 Passenger Management
- Register as a passenger.
- Manage profile and credentials.
- Sign in securely using credentials.
- Personal Passenger Dashboard showing travel statistics.

### 🚌 Bus & Route Operations
- Dynamic route searches (e.g., Hyderabad to Bangalore).
- Listing matching buses with detailed durations, timings, and prices.
- Live search filtering by max price, bus operator types, and departure slots.

### 🎫 Booking & Payment Flow
- **Interactive Visual Seat Grid** simulating the bus cabin interior, showing available, occupied, and selected seats.
- Dynamic ticket pricing details and checkout panel.
- UPI, Credit Card, Debit Card, Net Banking, and Wallet payment options.
- PDF Ticket Generator displaying barcodes, journey specifications, and payment transaction details.
- Live ticket cancellations with instant refund status updates.

### ⚙️ Admin Console
- Administrative workspace allowing CRUD (Create, Read, Update, Delete) controls over:
  - **Passengers**
  - **Buses**
  - **Routes & Schedules**
  - **Bookings**
  - **Payments**
- Dialog modals displaying dynamic forms to perform inserts and updates.

---

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3 (Custom Glassmorphic styles, Google Font Outfit, responsive design), Vanilla JavaScript (ES6), Fetch API.
- **Backend**: Django 6.0.6, Django REST Framework 3.17.1, django-cors-headers.
- **Database**: SQLite3.

---

## 📁 Directory Layout

```
BusTicketBooking/
├── Backend/
│   ├── db.py            # sqlite3 table configurations & CRUD functions
│   ├── views.py         # Django Function-Based REST API views
│   ├── urls.py          # Django URL routing config
│   ├── settings.py      # Django settings (CORS, installed modules)
│   ├── wsgi.py          # WSGI configuration
│   ├── manage.py        # Django CLI entrypoint
│   └── seed.py          # Database seeding script (pre-populates sample data)
│
└── Frontend/
    ├── index.html                  # Homepage (Search Form & Promos)
    ├── login.html                  # Passenger Login
    ├── register.html               # Passenger Register
    ├── buses.html                  # Available Buses & Filters List
    ├── routes.html                 # Complete Routes Directory
    ├── booking.html                # Visual Cabin Seat Selector
    ├── payment.html                # Billing Checkout Panel
    ├── history.html                # Booking History & Cancellations
    ├── passenger_dashboard.html    # Passenger Statistics Dashboard
    ├── admin_dashboard.html        # Administrative Control Panel
    ├── style.css                   # Premium CSS Design System
    └── script.js                   # State Management & Fetch calls
```

---

## ⚙️ Running the Project Locally

### 1. Pre-requisites
Ensure Python 3.11+ is installed. Install Django and Django REST Framework dependencies:
```bash
pip install Django djangorestframework django-cors-headers requests
```

### 2. Setup the Database
Navigate to the `Backend/` folder and run the seeding script to initialize the SQLite database tables and insert the sample testing data:
```bash
cd BusTicketBooking/Backend
python seed.py
```

### 3. Run the Django REST API Server
Start the Django server on port **8001** (to avoid conflicts with default services on port 8000):
```bash
python manage.py runserver 127.0.0.1:8001
```

### 4. Serve the Frontend Web Pages
In a new command window, navigate to the `Frontend/` folder and serve it locally on port **8080**:
```bash
cd BusTicketBooking/Frontend
python -m http.server 8080
```
Open your web browser and navigate to:
👉 **[http://127.0.0.1:8080/index.html](http://127.0.0.1:8080/index.html)**

---

## 🔗 REST API Endpoints Reference

The backend exposes a collection of 20 CRUD REST APIs:

| Module | Method | Endpoint | Description |
|---|---|---|---|
| **Passenger** | `POST` | `/passengers/add/` | Add a new passenger profile |
| | `GET` | `/passengers/` | Fetch all registered passenger records |
| | `PUT` | `/passengers/update/<id>/` | Update passenger profile details |
| | `DELETE`| `/passengers/delete/<id>/` | Delete passenger profile |
| | `POST` | `/passengers/login/` | Passenger credentials verification |
| **Bus** | `POST` | `/buses/add/` | Add a new bus mapping |
| | `GET` | `/buses/` | Fetch list of all buses |
| | `PUT` | `/buses/update/<id>/` | Update bus details |
| | `DELETE`| `/buses/delete/<id>/` | Delete bus mapping |
| **Route** | `POST` | `/routes/add/` | Add a travel route |
| | `GET` | `/routes/` | Fetch operating routes |
| | `PUT` | `/routes/update/<id>/` | Update route mapping |
| | `DELETE`| `/routes/delete/<id>/` | Remove route mapping |
| **Booking** | `POST` | `/bookings/add/` | Add a passenger ticket booking |
| | `GET` | `/bookings/` | Fetch booking list |
| | `PUT` | `/bookings/update/<id>/` | Update booking status/details |
| | `DELETE`| `/bookings/delete/<id>/` | Delete booking record |
| **Payment** | `POST` | `/payments/add/` | Add payment transaction info |
| | `GET` | `/payments/` | Fetch transaction history |
| | `PUT` | `/payments/update/<id>/` | Update payment details |
| | `DELETE`| `/payments/delete/<id>/` | Delete payment record |

---

## 🌟 Bonus Features Implemented

1. **Bus Search with Filters**: Side panel on `buses.html` allowing immediate filtering by Maximum Fare range, Bus operator type (e.g. AC Sleeper, Luxury), and departure times (Morning/Afternoon/Night).
2. **Interactive Seat Selection Layout**: Fully graphical grid mapping of a bus cabin containing a driver's steering wheel, layout aisle division, and seats color-coded for Available (Slate), Selected (Indigo), and Occupied (Grey).
3. **Ticket Download (PDF)**: Printable ticket format generating stylized boarding pass details, transaction identifiers, and simulated barcode graphics via standard browser print commands.
4. **Booking Cancellation & Refund Status**: Clicking "Cancel Ticket" changes booking status to "Cancelled" and payment status to "Failed" (marking refund success) using direct database transaction sync.
5. **Journey History Dashboard**: Graphical metrics widget summarizing passenger statistics for Total Bookings, Upcoming Trips, Completed Trips, and Cancelled Bookings.

---

## 📷 Screenshots

### 🏠 Home Page
![Home Page](BusTicketBooking/Frontend/screenshots/homepage.png)

### 🚌 Available Buses with Filters
![Available Buses](BusTicketBooking/Frontend/screenshots/buses.png)

### 💺 Interactive Seat Selection
![Seat Selection](BusTicketBooking/Frontend/screenshots/booking.png)

### 💳 Payment Checkout Processing
![Payment Processing](BusTicketBooking/Frontend/screenshots/payment.png)
