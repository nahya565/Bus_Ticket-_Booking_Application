const API_BASE = 'http://127.0.0.1:8001';

// ==================== COMMON UTILITIES ====================
function showToast(message, type = 'info') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <span>${message}</span>
    `;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideOut 0.3s forwards';
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

function logoutUser() {
    localStorage.removeItem('user');
    showToast('Logged out successfully', 'success');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1000);
}

// Render dynamic navbar elements based on login state
function updateNavbar() {
    const user = getCurrentUser();
    const navMenu = document.getElementById('nav-menu');
    if (!navMenu) return;

    // Check if user is Admin or Passenger
    const isAdmin = user && user.email === 'admin@bus.com'; // Admin indicator
    
    let html = `
        <li><a href="index.html" class="nav-link ${isActivePage('index.html')}">Home</a></li>
        <li><a href="routes.html" class="nav-link ${isActivePage('routes.html')}">Routes</a></li>
    `;

    if (user) {
        if (isAdmin) {
            html += `
                <li><a href="admin_dashboard.html" class="nav-link ${isActivePage('admin_dashboard.html')}">Admin Panel</a></li>
                <li><button onclick="logoutUser()" class="nav-logout-btn">Logout</button></li>
            `;
        } else {
            html += `
                <li><a href="passenger_dashboard.html" class="nav-link ${isActivePage('passenger_dashboard.html')}">Dashboard</a></li>
                <li><a href="history.html" class="nav-link ${isActivePage('history.html')}">My Bookings</a></li>
                <li><button onclick="logoutUser()" class="nav-logout-btn">Logout (${user.full_name.split(' ')[0]})</button></li>
            `;
        }
    } else {
        html += `
            <li><a href="login.html" class="nav-auth-btn">Login / Register</a></li>
        `;
    }
    navMenu.innerHTML = html;
}

function isActivePage(filename) {
    const path = window.location.pathname;
    const page = path.substring(path.lastIndexOf('/') + 1);
    return page === filename || (page === '' && filename === 'index.html') ? 'active' : '';
}

document.addEventListener('DOMContentLoaded', () => {
    updateNavbar();
});


// ==================== PAGE LOGIC ====================

// --- 1. HOME & BUS SEARCH (index.html) ---
function initHomePage() {
    const searchForm = document.getElementById('home-search-form');
    if (searchForm) {
        // Set minimum date to today
        const dateInput = document.getElementById('journey_date');
        if (dateInput) {
            const today = new Date().toISOString().split('T')[0];
            dateInput.min = today;
        }

        searchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const source = document.getElementById('source').value.trim();
            const destination = document.getElementById('destination').value.trim();
            const journeyDate = document.getElementById('journey_date').value;

            if (!source || !destination || !journeyDate) {
                showToast('Please fill out all fields', 'warning');
                return;
            }

            localStorage.setItem('search_query', JSON.stringify({ source, destination, journeyDate }));
            window.location.href = 'buses.html';
        });
    }

    loadPopularRoutes();
}

async function loadPopularRoutes() {
    const grid = document.getElementById('popular-routes-grid');
    if (!grid) return;

    try {
        const response = await fetch(`${API_BASE}/routes/`);
        if (!response.ok) throw new Error('Failed to load routes');
        const routes = await response.json();

        if (routes.length === 0) {
            grid.innerHTML = '<p class="text-muted" style="grid-column: 1/-1; text-align: center;">No routes available at the moment.</p>';
            return;
        }

        // Show top 3 or all routes
        grid.innerHTML = routes.slice(0, 6).map(route => `
            <div class="card route-card" onclick="selectRoute('${route.source}', '${route.destination}')">
                <div class="route-header">
                    <h3>${route.source}</h3>
                    <span class="route-arrow">➔</span>
                    <h3>${route.destination}</h3>
                </div>
                <div class="route-details">
                    <span>Bus: ${route.bus_name}</span>
                    <span class="route-fare">₹${route.fare}</span>
                </div>
            </div>
        `).join('');
    } catch (err) {
        console.error(err);
        grid.innerHTML = '<p class="text-danger" style="grid-column: 1/-1; text-align: center;">Failed to connect to the backend server. Make sure it is running.</p>';
    }
}

function selectRoute(source, destination) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];

    localStorage.setItem('search_query', JSON.stringify({ source, destination, journeyDate: dateStr }));
    window.location.href = 'buses.html';
}


// --- 2. LOGIN & REGISTER (login.html, register.html) ---
function initLoginPage() {
    const loginForm = document.getElementById('login-form');
    if (!loginForm) return;

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;

        if (email === 'admin@bus.com' && password === 'admin123') {
            // Static Admin Login
            const adminUser = { full_name: 'Administrator', email: 'admin@bus.com', passenger_id: 999 };
            localStorage.setItem('user', JSON.stringify(adminUser));
            showToast('Welcome Admin!', 'success');
            setTimeout(() => { window.location.href = 'admin_dashboard.html'; }, 1000);
            return;
        }

        try {
            const res = await fetch(`${API_BASE}/passengers/login/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();
            if (res.ok) {
                localStorage.setItem('user', JSON.stringify(data));
                showToast(`Welcome back, ${data.full_name}!`, 'success');
                setTimeout(() => { window.location.href = 'passenger_dashboard.html'; }, 1000);
            } else {
                showToast(data.error || 'Invalid credentials', 'error');
            }
        } catch (err) {
            showToast('Network error, please try again.', 'error');
        }
    });
}

function initRegisterPage() {
    const regForm = document.getElementById('register-form');
    if (!regForm) return;

    regForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const full_name = document.getElementById('full_name').value.trim();
        const email = document.getElementById('email').value.trim();
        const phone = document.getElementById('phone').value.trim();
        const gender = document.getElementById('gender').value;
        const address = document.getElementById('address').value.trim();
        const password = document.getElementById('password').value;

        try {
            const res = await fetch(`${API_BASE}/passengers/add/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ full_name, email, phone, gender, address, password })
            });

            const data = await res.json();
            if (res.ok) {
                // Auto-login after registration
                localStorage.setItem('user', JSON.stringify(data));
                showToast('Registration successful! Welcome.', 'success');
                setTimeout(() => { window.location.href = 'passenger_dashboard.html'; }, 1000);
            } else {
                showToast(data.error || 'Registration failed', 'error');
            }
        } catch (err) {
            showToast('Network error, please try again.', 'error');
        }
    });
}


// --- 3. BUS SEARCH PAGE & FILTERS (buses.html) ---
let allMatchedBuses = []; // Temp holder for filters

async function initBusesPage() {
    const searchData = localStorage.getItem('search_query');
    if (!searchData) {
        window.location.href = 'index.html';
        return;
    }

    const { source, destination, journeyDate } = JSON.parse(searchData);

    // Display summary
    document.getElementById('route-source').innerText = source;
    document.getElementById('route-dest').innerText = destination;
    document.getElementById('route-date').innerText = new Date(journeyDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    // Load initial matched results
    await fetchMatchedBuses(source, destination);

    // Setup filter listeners
    const priceFilter = document.getElementById('price-range');
    const priceVal = document.getElementById('price-val');
    if (priceFilter) {
        priceFilter.addEventListener('input', (e) => {
            priceVal.innerText = `₹${e.target.value}`;
            applyFilters();
        });
    }

    const filterInputs = document.querySelectorAll('.filter-check, #price-range');
    filterInputs.forEach(input => {
        input.addEventListener('change', applyFilters);
    });
}

async function fetchMatchedBuses(source, destination) {
    const listContainer = document.getElementById('bus-list-container');
    if (!listContainer) return;

    try {
        // We will fetch both Routes and Buses, and join them
        const [routesRes, busesRes] = await Promise.all([
            fetch(`${API_BASE}/routes/`),
            fetch(`${API_BASE}/buses/`)
        ]);

        const routes = await routesRes.json();
        const buses = await busesRes.json();

        // Match routes by source and destination
        const matchedRoutes = routes.filter(r => 
            r.source.toLowerCase() === source.toLowerCase() && 
            r.destination.toLowerCase() === destination.toLowerCase()
        );

        allMatchedBuses = matchedRoutes.map(route => {
            // find bus details matching route's bus name
            const busInfo = buses.find(b => b.bus_name.toLowerCase() === route.bus_name.toLowerCase()) || {
                bus_type: 'Luxury',
                total_seats: 40,
                bus_number: 'N/A'
            };
            return {
                route_id: route.route_id,
                bus_name: route.bus_name,
                bus_type: busInfo.bus_type,
                bus_number: busInfo.bus_number,
                total_seats: busInfo.total_seats,
                departure_time: route.departure_time,
                arrival_time: route.arrival_time,
                fare: route.fare,
                source: route.source,
                destination: route.destination
            };
        });

        // Set max fare in range filter dynamically
        if (allMatchedBuses.length > 0) {
            const maxFare = Math.max(...allMatchedBuses.map(b => b.fare));
            const minFare = Math.min(...allMatchedBuses.map(b => b.fare));
            const rangeInput = document.getElementById('price-range');
            if (rangeInput) {
                rangeInput.max = maxFare + 200;
                rangeInput.min = Math.max(0, minFare - 200);
                rangeInput.value = maxFare + 200;
                document.getElementById('price-val').innerText = `₹${rangeInput.value}`;
            }
        }

        applyFilters();
    } catch (err) {
        listContainer.innerHTML = '<p class="text-danger">Failed to fetch buses. Backend might be down.</p>';
    }
}

function applyFilters() {
    const listContainer = document.getElementById('bus-list-container');
    if (!listContainer) return;

    // Get filter values
    const maxPrice = parseFloat(document.getElementById('price-range')?.value || 99999);
    
    const selectedTypes = [];
    document.querySelectorAll('input[name="bus_type"]:checked').forEach(cb => {
        selectedTypes.push(cb.value);
    });

    const selectedTimings = [];
    document.querySelectorAll('input[name="departure_time"]:checked').forEach(cb => {
        selectedTimings.push(cb.value);
    });

    // Filter list
    const filtered = allMatchedBuses.filter(bus => {
        // Price match
        if (bus.fare > maxPrice) return false;

        // Bus type match
        if (selectedTypes.length > 0 && !selectedTypes.includes(bus.bus_type)) return false;

        // Timing match
        if (selectedTimings.length > 0) {
            const hour = parseInt(bus.departure_time.split(':')[0]);
            let timeSlot = '';
            if (hour >= 6 && hour < 12) timeSlot = 'morning';
            else if (hour >= 12 && hour < 18) timeSlot = 'afternoon';
            else if (hour >= 18 || hour < 6) timeSlot = 'night';
            
            if (!selectedTimings.includes(timeSlot)) return false;
        }

        return true;
    });

    // Render results
    if (filtered.length === 0) {
        listContainer.innerHTML = `
            <div class="card" style="text-align: center; padding: 40px;">
                <h3 class="text-muted">No Buses Found</h3>
                <p class="text-muted" style="margin-top: 8px;">Try modifying your filters or search query.</p>
            </div>
        `;
        return;
    }

    listContainer.innerHTML = filtered.map(bus => `
        <div class="card bus-item-card">
            <div class="bus-grid">
                <div class="bus-info-col">
                    <h3>${bus.bus_name}</h3>
                    <span class="bus-type-badge">${bus.bus_type}</span>
                    <p class="text-muted" style="font-size: 13px; margin-top: 6px;">Bus No: ${bus.bus_number}</p>
                </div>
                <div class="bus-time-col">
                    <span class="bus-time">${bus.departure_time}</span>
                    <span class="bus-duration">${bus.source}</span>
                </div>
                <div class="bus-time-col">
                    <span class="bus-time">${bus.arrival_time}</span>
                    <span class="bus-duration">${bus.destination}</span>
                </div>
                <div class="bus-price-col">
                    ₹${bus.fare}
                </div>
                <div class="bus-action-col" style="grid-column: 1/-1; display: flex; justify-content: flex-end; margin-top: 10px;">
                    <button class="btn btn-primary" onclick="proceedToBooking(${JSON.stringify(bus).replace(/"/g, '&quot;')})">Book Now</button>
                </div>
            </div>
        </div>
    `).join('');
}

function proceedToBooking(bus) {
    const user = getCurrentUser();
    if (!user) {
        showToast('Please login to book tickets', 'warning');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1200);
        return;
    }
    
    // Save selected bus/route to local storage
    localStorage.setItem('selected_bus', JSON.stringify(bus));
    window.location.href = 'booking.html';
}


// --- 4. BOOKING & SEAT SELECTION (booking.html) ---
let selectedSeats = [];

async function initBookingPage() {
    const busData = localStorage.getItem('selected_bus');
    const searchQuery = localStorage.getItem('search_query');
    if (!busData || !searchQuery) {
        window.location.href = 'index.html';
        return;
    }

    const bus = JSON.parse(busData);
    const { journeyDate } = JSON.parse(searchQuery);

    // Display summary details
    document.getElementById('summary-bus-name').innerText = bus.bus_name;
    document.getElementById('summary-bus-type').innerText = bus.bus_type;
    document.getElementById('summary-route').innerText = `${bus.source} ➔ ${bus.destination}`;
    document.getElementById('summary-date').innerText = journeyDate;
    document.getElementById('summary-time').innerText = `${bus.departure_time} - ${bus.arrival_time}`;
    document.getElementById('summary-price').innerText = `₹${bus.fare} / seat`;

    // Visual seat selector layout (Bonus Feature)
    await generateSeatGrid(bus.bus_name, journeyDate, bus.fare);

    // Confirm booking click handler
    document.getElementById('confirm-booking-btn').addEventListener('click', () => {
        if (selectedSeats.length === 0) {
            showToast('Please select at least one seat to book', 'warning');
            return;
        }

        // Store selection and total fare, redirect to payment
        const bookingSummary = {
            bus,
            journeyDate,
            selectedSeats,
            totalFare: selectedSeats.length * bus.fare
        };
        localStorage.setItem('booking_summary', JSON.stringify(bookingSummary));
        window.location.href = 'payment.html';
    });
}

async function generateSeatGrid(busName, journeyDate, fare) {
    const grid = document.getElementById('seats-grid');
    if (!grid) return;

    try {
        // Fetch all bookings to block out occupied seats
        const res = await fetch(`${API_BASE}/bookings/`);
        if (!res.ok) throw new Error('Failed to load bookings');
        const bookings = await res.json();

        // Get occupied seats on this bus and date
        const occupiedSeats = bookings
            .filter(b => 
                b.bus_name.toLowerCase() === busName.toLowerCase() && 
                b.journey_date === journeyDate && 
                b.booking_status !== 'Cancelled'
            )
            .map(b => b.seat_number);

        grid.innerHTML = '';
        selectedSeats = [];

        // Generate 40 seats (A1 to A40 or S1 to S40)
        for (let i = 1; i <= 40; i++) {
            const seatNum = `S${i < 10 ? '0' + i : i}`;
            const isOccupied = occupiedSeats.includes(seatNum);

            const seatDiv = document.createElement('div');
            seatDiv.className = `seat ${isOccupied ? 'occupied' : 'available'}`;
            seatDiv.innerText = seatNum;

            if (!isOccupied) {
                seatDiv.addEventListener('click', () => {
                    if (seatDiv.classList.contains('selected')) {
                        seatDiv.classList.remove('selected');
                        selectedSeats = selectedSeats.filter(s => s !== seatNum);
                    } else {
                        seatDiv.classList.add('selected');
                        selectedSeats.push(seatNum);
                    }
                    updateTicketSummary(fare);
                });
            }
            grid.appendChild(seatDiv);
        }
    } catch (err) {
        showToast('Error loading seat grid', 'error');
    }
}

function updateTicketSummary(fare) {
    document.getElementById('summary-seats').innerText = selectedSeats.length > 0 ? selectedSeats.join(', ') : 'None';
    document.getElementById('summary-seats-count').innerText = selectedSeats.length;
    document.getElementById('summary-total-fare').innerText = `₹${selectedSeats.length * fare}`;
}


// --- 5. PAYMENT PAGE (payment.html) ---
let selectedPaymentMethod = '';

function initPaymentPage() {
    const summaryData = localStorage.getItem('booking_summary');
    if (!summaryData) {
        window.location.href = 'index.html';
        return;
    }

    const summary = JSON.parse(summaryData);
    document.getElementById('pay-amount').innerText = `₹${summary.totalFare}`;
    document.getElementById('pay-seats').innerText = summary.selectedSeats.join(', ');
    document.getElementById('pay-route').innerText = `${summary.bus.source} to ${summary.bus.destination}`;

    // Select payment method buttons
    const btns = document.querySelectorAll('.payment-method-btn');
    btns.forEach(btn => {
        btn.addEventListener('click', () => {
            btns.forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            selectedPaymentMethod = btn.dataset.method;
        });
    });

    // Pay now action
    document.getElementById('pay-now-btn').addEventListener('click', processPayment);
}

async function processPayment() {
    if (!selectedPaymentMethod) {
        showToast('Please select a payment method', 'warning');
        return;
    }

    const summary = JSON.parse(localStorage.getItem('booking_summary'));
    const user = getCurrentUser();

    // Disable button to prevent double submits
    const btn = document.getElementById('pay-now-btn');
    btn.disabled = true;
    btn.innerText = 'Processing...';

    try {
        const txnId = 'TXN' + Math.floor(100000000 + Math.random() * 900000000);
        
        // Loop over each selected seat to create separate bookings as required
        for (const seat of summary.selectedSeats) {
            // 1. Create Booking
            const bookingPayload = {
                passenger_name: user.full_name,
                bus_name: summary.bus.bus_name,
                source: summary.bus.source,
                destination: summary.bus.destination,
                journey_date: summary.journeyDate,
                seat_number: seat,
                ticket_price: summary.bus.fare,
                booking_status: 'Confirmed'
            };

            const bookRes = await fetch(`${API_BASE}/bookings/add/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bookingPayload)
            });

            if (!bookRes.ok) {
                throw new Error('Booking creation failed');
            }
            
            const newBooking = await bookRes.json();

            // 2. Create Payment Record
            const paymentPayload = {
                booking_id: newBooking.booking_id,
                passenger_name: user.full_name,
                amount: summary.bus.fare,
                payment_method: selectedPaymentMethod,
                payment_status: 'Success',
                transaction_id: txnId
            };

            const payRes = await fetch(`${API_BASE}/payments/add/`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(paymentPayload)
            });

            if (!payRes.ok) {
                throw new Error('Payment recording failed');
            }
        }

        showToast('Payment successful! Your tickets are booked.', 'success');
        
        // Clear booking local states
        localStorage.removeItem('booking_summary');
        localStorage.removeItem('selected_bus');

        setTimeout(() => {
            window.location.href = 'history.html';
        }, 1500);

    } catch (err) {
        showToast(err.message || 'Payment failed', 'error');
        btn.disabled = false;
        btn.innerText = 'Confirm Payment';
    }
}


// --- 6. BOOKING HISTORY & CANCELLATION (history.html) ---
async function initHistoryPage() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    const list = document.getElementById('history-list');
    if (!list) return;

    try {
        // Fetch all bookings and payments
        const [bookingsRes, paymentsRes] = await Promise.all([
            fetch(`${API_BASE}/bookings/`),
            fetch(`${API_BASE}/payments/`)
        ]);

        const bookings = await bookingsRes.json();
        const payments = await paymentsRes.json();

        // Filter bookings belonging to this passenger
        const myBookings = bookings.filter(b => b.passenger_name.toLowerCase() === user.full_name.toLowerCase());

        if (myBookings.length === 0) {
            list.innerHTML = `
                <div class="card" style="text-align: center; padding: 40px;">
                    <h3 class="text-muted">No Booking History</h3>
                    <p class="text-muted" style="margin-top: 8px;">Explore routes and start booking today!</p>
                </div>
            `;
            return;
        }

        // Sort descending by booking ID
        myBookings.sort((a, b) => b.booking_id - a.booking_id);

        list.innerHTML = myBookings.map(booking => {
            // Find payment details
            const payment = payments.find(p => p.booking_id === booking.booking_id) || {
                payment_status: 'Pending',
                payment_method: 'N/A',
                transaction_id: 'N/A'
            };

            const statusClass = booking.booking_status.toLowerCase();
            const payStatusClass = payment.payment_status.toLowerCase();

            // Cancel action condition
            const isConfirmed = booking.booking_status === 'Confirmed';
            const cancelBtn = isConfirmed 
                ? `<button class="btn btn-danger btn-sm" onclick="cancelTicket(${booking.booking_id})">Cancel Ticket</button>`
                : '';

            return `
                <div class="card ticket-item status-${statusClass}">
                    <div class="ticket-grid">
                        <div>
                            <p class="text-muted" style="font-size: 13px;">Booking ID: #${booking.booking_id}</p>
                            <h3 style="margin-top: 4px;">${booking.source} ➔ ${booking.destination}</h3>
                            <p class="text-muted" style="margin-top: 4px;">Bus: ${booking.bus_name} | Seat: <strong>${booking.seat_number}</strong></p>
                            <p class="text-muted" style="font-size: 14px;">Journey Date: <strong>${booking.journey_date}</strong></p>
                        </div>
                        <div>
                            <p class="text-muted" style="font-size: 13px;">Payment Status</p>
                            <span class="ticket-badge badge-${payStatusClass === 'success' ? 'success' : payStatusClass === 'failed' ? 'danger' : 'warning'}" style="margin-top: 4px;">
                                ${payment.payment_status}
                            </span>
                            <p class="text-muted" style="font-size: 12px; margin-top: 4px;">via ${payment.payment_method}</p>
                        </div>
                        <div>
                            <p class="text-muted" style="font-size: 13px;">Ticket Status</p>
                            <span class="ticket-badge badge-${statusClass === 'confirmed' ? 'success' : statusClass === 'cancelled' ? 'danger' : 'warning'}" style="margin-top: 4px;">
                                ${booking.booking_status}
                            </span>
                            <p style="font-weight: 700; margin-top: 4px;">₹${booking.ticket_price}</p>
                        </div>
                        <div class="ticket-actions" style="grid-column: 1/-1;">
                            ${cancelBtn}
                            <button class="btn btn-secondary btn-sm" onclick="printPDFTicket(${JSON.stringify(booking).replace(/"/g, '&quot;')}, ${JSON.stringify(payment).replace(/"/g, '&quot;')})">Download PDF</button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

    } catch (err) {
        list.innerHTML = '<p class="text-danger">Failed to retrieve booking history.</p>';
    }
}

async function cancelTicket(bookingId) {
    if (!confirm('Are you sure you want to cancel this booking? A refund will be initiated to your original payment method.')) {
        return;
    }

    try {
        // Fetch original booking details
        const getRes = await fetch(`${API_BASE}/bookings/`);
        const bookings = await getRes.json();
        const booking = bookings.find(b => b.booking_id === bookingId);

        if (!booking) {
            showToast('Booking not found', 'error');
            return;
        }

        // Update status to Cancelled
        booking.booking_status = 'Cancelled';

        const updateRes = await fetch(`${API_BASE}/bookings/update/${bookingId}/`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(booking)
        });

        if (updateRes.ok) {
            // Also find and update corresponding payment status to "Failed" or "Cancelled/Refunded"
            const payRes = await fetch(`${API_BASE}/payments/`);
            const payments = await payRes.json();
            const payment = payments.find(p => p.booking_id === bookingId);
            
            if (payment) {
                payment.payment_status = 'Failed'; // Mark failed upon cancellation/refund
                await fetch(`${API_BASE}/payments/update/${payment.payment_id}/`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payment)
                });
            }

            showToast('Booking cancelled successfully and refund initiated', 'success');
            initHistoryPage(); // Reload list
        } else {
            showToast('Failed to cancel booking', 'error');
        }
    } catch (err) {
        showToast('Error processing cancellation', 'error');
    }
}

function printPDFTicket(booking, payment) {
    // Generate simple PDF layout in a printable window
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <html>
        <head>
            <title>Ticket - Booking #${booking.booking_id}</title>
            <style>
                body { font-family: Arial, sans-serif; padding: 40px; background-color: #f8fafc; color: #1e293b; }
                .ticket {
                    background: white; border: 2px solid #e2e8f0; border-radius: 12px;
                    padding: 30px; max-width: 600px; margin: 0 auto;
                    box-shadow: 0 4px 6px rgba(0,0,0,0.05);
                }
                .header { border-bottom: 2px dashed #cbd5e1; padding-bottom: 15px; margin-bottom: 20px; display: flex; justify-content: space-between; }
                .logo { font-size: 24px; font-weight: bold; color: #6366f1; }
                .status { font-weight: bold; padding: 4px 10px; border-radius: 20px; font-size: 12px; }
                .status-confirmed { background: #d1fae5; color: #065f46; }
                .status-cancelled { background: #fee2e2; color: #991b1b; }
                .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 20px; }
                .label { font-size: 11px; color: #64748b; text-transform: uppercase; }
                .val { font-size: 15px; font-weight: bold; margin-top: 2px; }
                .barcode { border-top: 2px dashed #cbd5e1; padding-top: 20px; margin-top: 20px; text-align: center; }
                .barcode-lines {
                    height: 40px;
                    background: repeating-linear-gradient(90deg, #000, #000 2px, #fff 2px, #fff 5px, #000 5px, #000 9px, #fff 9px, #fff 11px);
                    width: 200px; margin: 0 auto;
                }
            </style>
        </head>
        <body>
            <div class="ticket">
                <div class="header">
                    <div class="logo">🚌 RedBus Express</div>
                    <div class="status status-${booking.booking_status.toLowerCase()}">${booking.booking_status}</div>
                </div>
                <div class="grid">
                    <div>
                        <div class="label">Passenger</div>
                        <div class="val">${booking.passenger_name}</div>
                    </div>
                    <div>
                        <div class="label">Booking ID</div>
                        <div class="val">#${booking.booking_id}</div>
                    </div>
                    <div>
                        <div class="label">From ➔ To</div>
                        <div class="val">${booking.source} to ${booking.destination}</div>
                    </div>
                    <div>
                        <div class="label">Journey Date</div>
                        <div class="val">${booking.journey_date}</div>
                    </div>
                    <div>
                        <div class="label">Bus Operator / Type</div>
                        <div class="val">${booking.bus_name} (${booking.seat_number})</div>
                    </div>
                    <div>
                        <div class="label">Total Price</div>
                        <div class="val">₹${booking.ticket_price}</div>
                    </div>
                    <div>
                        <div class="label">Transaction ID</div>
                        <div class="val">${payment.transaction_id}</div>
                    </div>
                    <div>
                        <div class="label">Payment Status</div>
                        <div class="val">${payment.payment_status} (${payment.payment_method})</div>
                    </div>
                </div>
                <div class="barcode">
                    <div class="barcode-lines"></div>
                    <div style="font-size: 12px; margin-top: 5px; letter-spacing: 2px;">${payment.transaction_id || '9876543210'}</div>
                </div>
            </div>
            <script>
                window.onload = function() { window.print(); }
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
}


// --- 7. PASSENGER DASHBOARD (passenger_dashboard.html) ---
async function initPassengerDashboard() {
    const user = getCurrentUser();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('passenger-name').innerText = user.full_name;

    try {
        // Fetch all bookings and routes to compute statistics
        const [bookingsRes, routesRes] = await Promise.all([
            fetch(`${API_BASE}/bookings/`),
            fetch(`${API_BASE}/routes/`)
        ]);

        const bookings = await bookingsRes.json();
        const routes = await routesRes.json();

        // Filter bookings belonging to this passenger
        const myBookings = bookings.filter(b => b.passenger_name.toLowerCase() === user.full_name.toLowerCase());

        // Count totals
        const total = myBookings.length;
        const cancelled = myBookings.filter(b => b.booking_status === 'Cancelled').length;

        // Upcoming vs Completed based on current date
        const today = new Date().toISOString().split('T')[0];
        let upcoming = 0;
        let completed = 0;

        const upcomingTripsList = [];

        myBookings.forEach(booking => {
            if (booking.booking_status !== 'Cancelled') {
                if (booking.journey_date >= today) {
                    upcoming++;
                    upcomingTripsList.push(booking);
                } else {
                    completed++;
                }
            }
        });

        // Set text
        document.getElementById('stat-total').innerText = total;
        document.getElementById('stat-upcoming').innerText = upcoming;
        document.getElementById('stat-completed').innerText = completed;
        document.getElementById('stat-cancelled').innerText = cancelled;

        // Populate upcoming trips table/list
        const upcomingContainer = document.getElementById('upcoming-trips-list');
        if (upcomingContainer) {
            if (upcomingTripsList.length === 0) {
                upcomingContainer.innerHTML = '<tr><td colspan="4" class="text-muted" style="text-align: center;">No upcoming trips scheduled.</td></tr>';
                return;
            }

            // Sort ascending by journey date
            upcomingTripsList.sort((a, b) => a.journey_date.localeCompare(b.journey_date));

            upcomingContainer.innerHTML = upcomingTripsList.map(trip => `
                <tr>
                    <td><strong>${trip.journey_date}</strong></td>
                    <td>${trip.source} ➔ ${trip.destination}</td>
                    <td>${trip.bus_name} (Seat: ${trip.seat_number})</td>
                    <td><span class="ticket-badge badge-success">Confirmed</span></td>
                </tr>
            `).join('');
        }

    } catch (err) {
        showToast('Error retrieving dashboard stats', 'error');
    }
}


// --- 8. ADMIN DASHBOARD (admin_dashboard.html) ---
let currentTab = 'passengers';
let adminDataList = [];

function initAdminDashboard() {
    const user = getCurrentUser();
    if (!user || user.email !== 'admin@bus.com') {
        window.location.href = 'index.html'; // Direct non-admins away
        return;
    }

    // Set tab listeners
    const tabs = document.querySelectorAll('.admin-tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentTab = tab.dataset.tab;
            loadAdminTabContent();
        });
    });

    loadAdminTabContent();
}

async function loadAdminTabContent() {
    const tableHeader = document.getElementById('admin-table-header');
    const tableBody = document.getElementById('admin-table-body');
    const tabTitle = document.getElementById('admin-tab-title');
    const addBtn = document.getElementById('admin-add-btn');

    if (!tableHeader || !tableBody) return;

    tabTitle.innerText = currentTab.charAt(0).toUpperCase() + currentTab.slice(1);
    addBtn.style.display = currentTab === 'payments' ? 'none' : 'inline-block'; // Payments are read-only generally

    try {
        const response = await fetch(`${API_BASE}/${currentTab}/`);
        if (!response.ok) throw new Error('API request failed');
        adminDataList = await response.json();

        // Build Table structure
        if (currentTab === 'passengers') {
            tableHeader.innerHTML = `
                <th>ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Gender</th>
                <th>Address</th>
                <th>Actions</th>
            `;
            tableBody.innerHTML = adminDataList.map(item => `
                <tr>
                    <td>${item.passenger_id}</td>
                    <td><strong>${item.full_name}</strong></td>
                    <td>${item.email}</td>
                    <td>${item.phone}</td>
                    <td>${item.gender}</td>
                    <td>${item.address}</td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="openAdminEditModal(${item.passenger_id})">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteAdminItem(${item.passenger_id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
        else if (currentTab === 'buses') {
            tableHeader.innerHTML = `
                <th>ID</th>
                <th>Bus Name</th>
                <th>Bus Number</th>
                <th>Bus Type</th>
                <th>Seats</th>
                <th>Operator</th>
                <th>Actions</th>
            `;
            tableBody.innerHTML = adminDataList.map(item => `
                <tr>
                    <td>${item.bus_id}</td>
                    <td><strong>${item.bus_name}</strong></td>
                    <td>${item.bus_number}</td>
                    <td><span class="bus-type-badge">${item.bus_type}</span></td>
                    <td>${item.total_seats}</td>
                    <td>${item.operator_name}</td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="openAdminEditModal(${item.bus_id})">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteAdminItem(${item.bus_id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
        else if (currentTab === 'routes') {
            tableHeader.innerHTML = `
                <th>ID</th>
                <th>Bus Name</th>
                <th>Source</th>
                <th>Destination</th>
                <th>Departure</th>
                <th>Arrival</th>
                <th>Fare</th>
                <th>Actions</th>
            `;
            tableBody.innerHTML = adminDataList.map(item => `
                <tr>
                    <td>${item.route_id}</td>
                    <td>${item.bus_name}</td>
                    <td><strong>${item.source}</strong></td>
                    <td><strong>${item.destination}</strong></td>
                    <td>${item.departure_time}</td>
                    <td>${item.arrival_time}</td>
                    <td>₹${item.fare}</td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="openAdminEditModal(${item.route_id})">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteAdminItem(${item.route_id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
        else if (currentTab === 'bookings') {
            tableHeader.innerHTML = `
                <th>ID</th>
                <th>Passenger</th>
                <th>Bus Name</th>
                <th>Route</th>
                <th>Journey Date</th>
                <th>Seat</th>
                <th>Price</th>
                <th>Status</th>
                <th>Actions</th>
            `;
            tableBody.innerHTML = adminDataList.map(item => `
                <tr>
                    <td>${item.booking_id}</td>
                    <td><strong>${item.passenger_name}</strong></td>
                    <td>${item.bus_name}</td>
                    <td>${item.source} ➔ ${item.destination}</td>
                    <td>${item.journey_date}</td>
                    <td><strong>${item.seat_number}</strong></td>
                    <td>₹${item.ticket_price}</td>
                    <td><span class="ticket-badge badge-${item.booking_status.toLowerCase() === 'confirmed' ? 'success' : item.booking_status.toLowerCase() === 'cancelled' ? 'danger' : 'warning'}">${item.booking_status}</span></td>
                    <td>
                        <button class="btn btn-secondary btn-sm" onclick="openAdminEditModal(${item.booking_id})">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="deleteAdminItem(${item.booking_id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
        else if (currentTab === 'payments') {
            tableHeader.innerHTML = `
                <th>ID</th>
                <th>Booking ID</th>
                <th>Passenger</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Status</th>
                <th>Transaction ID</th>
                <th>Actions</th>
            `;
            tableBody.innerHTML = adminDataList.map(item => `
                <tr>
                    <td>${item.payment_id}</td>
                    <td>#${item.booking_id}</td>
                    <td><strong>${item.passenger_name}</strong></td>
                    <td>₹${item.amount}</td>
                    <td>${item.payment_method}</td>
                    <td><span class="ticket-badge badge-${item.payment_status.toLowerCase() === 'success' ? 'success' : item.payment_status.toLowerCase() === 'failed' ? 'danger' : 'warning'}">${item.payment_status}</span></td>
                    <td><code>${item.transaction_id}</code></td>
                    <td>
                        <button class="btn btn-danger btn-sm" onclick="deleteAdminItem(${item.payment_id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }

    } catch (err) {
        tableBody.innerHTML = `<tr><td colspan="10" class="text-danger" style="text-align:center;">Failed to load data for ${currentTab}.</td></tr>`;
    }
}

// Open modals for Add/Edit
function openAdminAddModal() {
    const formContainer = document.getElementById('admin-form-fields');
    const modalTitle = document.getElementById('admin-modal-title');
    const recordIdInput = document.getElementById('admin-record-id');
    const form = document.getElementById('admin-modal-form');

    if (!formContainer || !form) return;

    recordIdInput.value = ''; // empty means create new
    modalTitle.innerText = `Add New ${currentTab.slice(0, -1)}`;

    // Build fields dynamically
    formContainer.innerHTML = getFormFieldsHTML(currentTab);
    
    document.getElementById('admin-modal').style.display = 'flex';
}

function openAdminEditModal(id) {
    const formContainer = document.getElementById('admin-form-fields');
    const modalTitle = document.getElementById('admin-modal-title');
    const recordIdInput = document.getElementById('admin-record-id');
    
    if (!formContainer) return;

    const item = adminDataList.find(x => {
        if (currentTab === 'passengers') return x.passenger_id === id;
        if (currentTab === 'buses') return x.bus_id === id;
        if (currentTab === 'routes') return x.route_id === id;
        if (currentTab === 'bookings') return x.booking_id === id;
        if (currentTab === 'payments') return x.payment_id === id;
    });

    if (!item) return;

    recordIdInput.value = id;
    modalTitle.innerText = `Edit ${currentTab.slice(0, -1)} #${id}`;
    formContainer.innerHTML = getFormFieldsHTML(currentTab, item);
    
    document.getElementById('admin-modal').style.display = 'flex';
}

function closeAdminModal() {
    const modal = document.getElementById('admin-modal');
    if (modal) modal.style.display = 'none';
}

// Generate the specific HTML layout of inputs depending on selected module tab
function getFormFieldsHTML(tab, val = {}) {
    if (tab === 'passengers') {
        return `
            <div class="input-group">
                <label>Full Name</label>
                <input type="text" id="pass_name" class="input-field" value="${val.full_name || ''}" required>
            </div>
            <div class="input-group">
                <label>Email</label>
                <input type="email" id="pass_email" class="input-field" value="${val.email || ''}" required>
            </div>
            <div class="form-grid-2">
                <div class="input-group">
                    <label>Phone</label>
                    <input type="text" id="pass_phone" class="input-field" value="${val.phone || ''}" required>
                </div>
                <div class="input-group">
                    <label>Gender</label>
                    <select id="pass_gender" class="input-field" required>
                        <option value="Male" ${val.gender === 'Male' ? 'selected' : ''}>Male</option>
                        <option value="Female" ${val.gender === 'Female' ? 'selected' : ''}>Female</option>
                        <option value="Other" ${val.gender === 'Other' ? 'selected' : ''}>Other</option>
                    </select>
                </div>
            </div>
            <div class="input-group">
                <label>Address</label>
                <input type="text" id="pass_address" class="input-field" value="${val.address || ''}" required>
            </div>
            <div class="input-group">
                <label>Password</label>
                <input type="password" id="pass_password" class="input-field" value="${val.password || ''}" required>
            </div>
        `;
    }
    else if (tab === 'buses') {
        return `
            <div class="input-group">
                <label>Bus Name</label>
                <input type="text" id="bus_name" class="input-field" value="${val.bus_name || ''}" required>
            </div>
            <div class="form-grid-2">
                <div class="input-group">
                    <label>Bus Number</label>
                    <input type="text" id="bus_number" class="input-field" value="${val.bus_number || ''}" required>
                </div>
                <div class="input-group">
                    <label>Bus Type</label>
                    <select id="bus_type" class="input-field" required>
                        <option value="AC Sleeper" ${val.bus_type === 'AC Sleeper' ? 'selected' : ''}>AC Sleeper</option>
                        <option value="Non-AC Sleeper" ${val.bus_type === 'Non-AC Sleeper' ? 'selected' : ''}>Non-AC Sleeper</option>
                        <option value="AC Seater" ${val.bus_type === 'AC Seater' ? 'selected' : ''}>AC Seater</option>
                        <option value="Non-AC Seater" ${val.bus_type === 'Non-AC Seater' ? 'selected' : ''}>Non-AC Seater</option>
                        <option value="Luxury" ${val.bus_type === 'Luxury' ? 'selected' : ''}>Luxury</option>
                    </select>
                </div>
            </div>
            <div class="form-grid-2">
                <div class="input-group">
                    <label>Total Seats</label>
                    <input type="number" id="bus_seats" class="input-field" value="${val.total_seats || 40}" required>
                </div>
                <div class="input-group">
                    <label>Operator Name</label>
                    <input type="text" id="bus_operator" class="input-field" value="${val.operator_name || ''}" required>
                </div>
            </div>
        `;
    }
    else if (tab === 'routes') {
        return `
            <div class="input-group">
                <label>Bus Name Mapping</label>
                <input type="text" id="rt_bus_name" class="input-field" value="${val.bus_name || ''}" required>
            </div>
            <div class="form-grid-2">
                <div class="input-group">
                    <label>Source</label>
                    <input type="text" id="rt_source" class="input-field" value="${val.source || ''}" required>
                </div>
                <div class="input-group">
                    <label>Destination</label>
                    <input type="text" id="rt_dest" class="input-field" value="${val.destination || ''}" required>
                </div>
            </div>
            <div class="form-grid-2">
                <div class="input-group">
                    <label>Departure Time</label>
                    <input type="text" id="rt_dep" class="input-field" placeholder="HH:MM" value="${val.departure_time || ''}" required>
                </div>
                <div class="input-group">
                    <label>Arrival Time</label>
                    <input type="text" id="rt_arr" class="input-field" placeholder="HH:MM" value="${val.arrival_time || ''}" required>
                </div>
            </div>
            <div class="input-group">
                <label>Fare (Price)</label>
                <input type="number" id="rt_fare" class="input-field" value="${val.fare || ''}" required>
            </div>
        `;
    }
    else if (tab === 'bookings') {
        return `
            <div class="input-group">
                <label>Passenger Name</label>
                <input type="text" id="bk_pass_name" class="input-field" value="${val.passenger_name || ''}" required>
            </div>
            <div class="input-group">
                <label>Bus Name</label>
                <input type="text" id="bk_bus_name" class="input-field" value="${val.bus_name || ''}" required>
            </div>
            <div class="form-grid-2">
                <div class="input-group">
                    <label>Source</label>
                    <input type="text" id="bk_source" class="input-field" value="${val.source || ''}" required>
                </div>
                <div class="input-group">
                    <label>Destination</label>
                    <input type="text" id="bk_dest" class="input-field" value="${val.destination || ''}" required>
                </div>
            </div>
            <div class="form-grid-2">
                <div class="input-group">
                    <label>Journey Date</label>
                    <input type="date" id="bk_date" class="input-field" value="${val.journey_date || ''}" required>
                </div>
                <div class="input-group">
                    <label>Seat Number</label>
                    <input type="text" id="bk_seat" class="input-field" value="${val.seat_number || ''}" required>
                </div>
            </div>
            <div class="form-grid-2">
                <div class="input-group">
                    <label>Ticket Price</label>
                    <input type="number" id="bk_price" class="input-field" value="${val.ticket_price || ''}" required>
                </div>
                <div class="input-group">
                    <label>Booking Status</label>
                    <select id="bk_status" class="input-field" required>
                        <option value="Confirmed" ${val.booking_status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                        <option value="Cancelled" ${val.booking_status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                        <option value="Pending" ${val.booking_status === 'Pending' ? 'selected' : ''}>Pending</option>
                    </select>
                </div>
            </div>
        `;
    }
}

// Handle Form Submission
async function submitAdminForm(e) {
    e.preventDefault();
    const recordId = document.getElementById('admin-record-id').value;
    const isEdit = recordId !== '';

    let payload = {};
    let endpoint = '';

    if (currentTab === 'passengers') {
        payload = {
            full_name: document.getElementById('pass_name').value,
            email: document.getElementById('pass_email').value,
            phone: document.getElementById('pass_phone').value,
            gender: document.getElementById('pass_gender').value,
            address: document.getElementById('pass_address').value,
            password: document.getElementById('pass_password').value
        };
        endpoint = isEdit ? `passengers/update/${recordId}/` : 'passengers/add/';
    }
    else if (currentTab === 'buses') {
        payload = {
            bus_name: document.getElementById('bus_name').value,
            bus_number: document.getElementById('bus_number').value,
            bus_type: document.getElementById('bus_type').value,
            total_seats: parseInt(document.getElementById('bus_seats').value),
            operator_name: document.getElementById('bus_operator').value
        };
        endpoint = isEdit ? `buses/update/${recordId}/` : 'buses/add/';
    }
    else if (currentTab === 'routes') {
        payload = {
            bus_name: document.getElementById('rt_bus_name').value,
            source: document.getElementById('rt_source').value,
            destination: document.getElementById('rt_dest').value,
            departure_time: document.getElementById('rt_dep').value,
            arrival_time: document.getElementById('rt_arr').value,
            fare: parseFloat(document.getElementById('rt_fare').value)
        };
        endpoint = isEdit ? `routes/update/${recordId}/` : 'routes/add/';
    }
    else if (currentTab === 'bookings') {
        payload = {
            passenger_name: document.getElementById('bk_pass_name').value,
            bus_name: document.getElementById('bk_bus_name').value,
            source: document.getElementById('bk_source').value,
            destination: document.getElementById('bk_dest').value,
            journey_date: document.getElementById('bk_date').value,
            seat_number: document.getElementById('bk_seat').value,
            ticket_price: parseFloat(document.getElementById('bk_price').value),
            booking_status: document.getElementById('bk_status').value
        };
        endpoint = isEdit ? `bookings/update/${recordId}/` : 'bookings/add/';
    }

    try {
        const method = isEdit ? 'PUT' : 'POST';
        const res = await fetch(`${API_BASE}/${endpoint}`, {
            method: method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            showToast(`${currentTab.slice(0, -1)} ${isEdit ? 'updated' : 'added'} successfully`, 'success');
            closeAdminModal();
            loadAdminTabContent();
        } else {
            const errData = await res.json();
            showToast(errData.error || 'Operation failed', 'error');
        }
    } catch (err) {
        showToast('Network error, please try again', 'error');
    }
}

async function deleteAdminItem(id) {
    if (!confirm(`Are you sure you want to delete this ${currentTab.slice(0, -1)}?`)) return;

    try {
        const res = await fetch(`${API_BASE}/${currentTab}/delete/${id}/`, {
            method: 'DELETE'
        });

        if (res.ok) {
            showToast('Deleted successfully', 'success');
            loadAdminTabContent();
        } else {
            showToast('Delete operation failed', 'error');
        }
    } catch (err) {
        showToast('Network error, please try again', 'error');
    }
}


// --- 9. STATIC ROUTES DIRECTORY PAGE (routes.html) ---
async function initRoutesPage() {
    const list = document.getElementById('routes-list-body');
    if (!list) return;

    try {
        const response = await fetch(`${API_BASE}/routes/`);
        const routes = await response.json();

        if (routes.length === 0) {
            list.innerHTML = '<tr><td colspan="5" class="text-muted" style="text-align: center;">No travel routes available at this time.</td></tr>';
            return;
        }

        list.innerHTML = routes.map(route => `
            <tr>
                <td><strong>${route.source}</strong></td>
                <td><strong>${route.destination}</strong></td>
                <td>${route.bus_name}</td>
                <td>${route.departure_time} - ${route.arrival_time}</td>
                <td><strong class="text-success">₹${route.fare}</strong></td>
                <td><button class="btn btn-primary btn-sm" onclick="selectRoute('${route.source}', '${route.destination}')">Search Tickets</button></td>
            </tr>
        `).join('');
    } catch (err) {
        list.innerHTML = '<tr><td colspan="5" class="text-danger" style="text-align: center;">Failed to load routes listing. Backend server offline.</td></tr>';
    }
}
