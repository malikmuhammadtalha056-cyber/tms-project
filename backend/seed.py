from app import app, db, User, Vehicle, Driver, Route, Schedule, Student, Trip
from werkzeug.security import generate_password_hash
from datetime import date, time

with app.app_context():
    db.create_all()
    demo = [
        ("TMS Administrator", "admin@uoc.edu.pk", "Admin"),
        ("Demo Driver", "driver@uoc.edu.pk", "Driver"),
        ("Demo Student", "student@uoc.edu.pk", "Student"),
        ("University Management", "management@uoc.edu.pk", "Management")
    ]
    users = {}
    for name, email, role in demo:
        user = User.query.filter_by(email=email).first()
        if not user:
            user = User(name=name, email=email, password_hash=generate_password_hash("Pass123!"), role=role)
            db.session.add(user)
        users[role] = user
    db.session.commit()

    if Vehicle.query.count() == 0:
        vehicle = Vehicle(registration_no="LEA-2026", type="Coaster", capacity=28, status="Assigned", current_stop="University Gate")
        db.session.add(vehicle)
        db.session.flush()
        route = Route(route_name="Chakwal City Route", start_point="City Terminal", end_point="University of Chakwal", stops="City Terminal, Talagang Road, Kallar Kahar Chowk, University Gate")
        db.session.add(route)
        db.session.flush()
        driver = Driver(user_id=users["Driver"].user_id, name="Demo Driver", contact="0300-0000000", license_no="DRV-1001", vehicle_id=vehicle.vehicle_id)
        student = Student(user_id=users["Student"].user_id, name="Demo Student", contact="0300-1111111", route_id=route.route_id)
        db.session.add_all([driver, student])
        db.session.flush()
        schedule = Schedule(route_id=route.route_id, departure_time=time(7,30), arrival_time=time(8,15))
        db.session.add(schedule)
        db.session.flush()
        trip = Trip(vehicle_id=vehicle.vehicle_id, driver_id=driver.driver_id, schedule_id=schedule.schedule_id, trip_date=date.today(), status="Assigned", current_stop="City Terminal")
        db.session.add(trip)
        db.session.commit()
    print("Seed complete. Demo password for all four accounts: Pass123!")
