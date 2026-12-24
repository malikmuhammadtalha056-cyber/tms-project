import os
from datetime import timedelta, datetime, date, time
from functools import wraps
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from werkzeug.security import generate_password_hash, check_password_hash
from dotenv import load_dotenv
from sqlalchemy import text

load_dotenv()
app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", "mysql+pymysql://root:password@localhost:3306/tms_db")
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET_KEY", "dev-only-change-me")
app.config["JWT_ACCESS_TOKEN_EXPIRES"] = timedelta(minutes=30)
CORS(
    app,
    resources={
        r"/api/*": {
            "origins": [
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://localhost:5174",
                "http://127.0.0.1:5174",
                "http://localhost:4173",
                "http://127.0.0.1:4173",
            ]
        }
    },
)
db = SQLAlchemy(app)
jwt = JWTManager(app)

class User(db.Model):
    __tablename__ = "users"
    user_id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(160), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum("Admin", "Driver", "Student", "Management"), nullable=False)
    status = db.Column(db.Enum("Active", "Inactive"), nullable=False, default="Active")

class Route(db.Model):
    __tablename__ = "routes"
    route_id = db.Column(db.Integer, primary_key=True)
    route_name = db.Column(db.String(120), nullable=False)
    start_point = db.Column(db.String(160), nullable=False)
    end_point = db.Column(db.String(160), nullable=False)
    stops = db.Column(db.Text)

class Vehicle(db.Model):
    __tablename__ = "vehicles"
    vehicle_id = db.Column(db.Integer, primary_key=True)
    registration_no = db.Column(db.String(40), unique=True, nullable=False)
    type = db.Column(db.String(80), nullable=False)
    capacity = db.Column(db.Integer, nullable=False)
    status = db.Column(db.Enum("Available", "Assigned", "On Route", "Maintenance"), default="Available")
    current_stop = db.Column(db.String(160))

class Driver(db.Model):
    __tablename__ = "drivers"
    driver_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id", ondelete="SET NULL"), unique=True)
    name = db.Column(db.String(120), nullable=False)
    contact = db.Column(db.String(30))
    license_no = db.Column(db.String(80), unique=True, nullable=False)
    vehicle_id = db.Column(db.Integer, db.ForeignKey("vehicles.vehicle_id", ondelete="SET NULL"), unique=True)

class Student(db.Model):
    __tablename__ = "students"
    student_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id", ondelete="SET NULL"), unique=True)
    name = db.Column(db.String(120), nullable=False)
    contact = db.Column(db.String(30))
    route_id = db.Column(db.Integer, db.ForeignKey("routes.route_id", ondelete="RESTRICT"))

class Schedule(db.Model):
    __tablename__ = "schedules"
    schedule_id = db.Column(db.Integer, primary_key=True)
    route_id = db.Column(db.Integer, db.ForeignKey("routes.route_id", ondelete="RESTRICT"), nullable=False)
    departure_time = db.Column(db.Time, nullable=False)
    arrival_time = db.Column(db.Time, nullable=False)

class Trip(db.Model):
    __tablename__ = "trips"
    trip_id = db.Column(db.Integer, primary_key=True)
    vehicle_id = db.Column(db.Integer, db.ForeignKey("vehicles.vehicle_id", ondelete="RESTRICT"), nullable=False)
    driver_id = db.Column(db.Integer, db.ForeignKey("drivers.driver_id", ondelete="RESTRICT"), nullable=False)
    schedule_id = db.Column(db.Integer, db.ForeignKey("schedules.schedule_id", ondelete="RESTRICT"), nullable=False)
    trip_date = db.Column(db.Date, nullable=False)
    status = db.Column(db.Enum("Scheduled", "Assigned", "On Route", "Delayed", "Completed"), default="Scheduled")
    current_stop = db.Column(db.String(160))

def ok(data=None, message="Success", status=200):
    return jsonify({"message": message, "data": data}), status

def fail(message, status=400):
    return jsonify({"message": message}), status

def get_current_user():
    uid = get_jwt_identity()
    try:
        user_id = int(uid)
    except (TypeError, ValueError):
        return None
    user = db.session.get(User, user_id)
    if not user or user.status != "Active":
        return None
    return user

@jwt.expired_token_loader
def handle_expired_token(_jwt_header, _jwt_payload):
    return fail("Your session has expired. Please sign in again.", 401)

@jwt.invalid_token_loader
def handle_invalid_token(_reason):
    return fail("Invalid authentication token. Please sign in again.", 401)

@jwt.unauthorized_loader
def handle_missing_token(_reason):
    return fail("Authentication required. Please sign in.", 401)

def role_required(*roles):
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            user = get_current_user()
            if not user:
                return fail("Session expired or user inactive.", 401)
            if user.role not in roles:
                return fail("You do not have permission for this action.", 403)
            return fn(*args, **kwargs)
        return wrapper
    return decorator

def parse_time_value(value):
    if isinstance(value, time):
        return value
    text_val = str(value).strip()
    parts = text_val.split(":")
    if len(parts) == 2:
        return time(int(parts[0]), int(parts[1]))
    if len(parts) == 3:
        return time(int(parts[0]), int(parts[1]), int(parts[2]))
    return time.fromisoformat(text_val)

def normalize_value(field, value):
    if value in ("", None):
        return None
    if field in ("capacity", "vehicle_id", "driver_id", "schedule_id", "route_id", "user_id"):
        return int(value)
    if field in ("departure_time", "arrival_time") and isinstance(value, str):
        return parse_time_value(value)
    if field == "trip_date" and isinstance(value, str):
        return date.fromisoformat(value.strip())
    return value.strip() if isinstance(value, str) else value

def serialize(model):
    result = {}
    for col in model.__table__.columns:
        value = getattr(model, col.name)
        result[col.name] = value.isoformat() if hasattr(value, "isoformat") and value is not None else value
    if isinstance(model, Trip):
        vehicle = db.session.get(Vehicle, model.vehicle_id)
        driver = db.session.get(Driver, model.driver_id)
        schedule = db.session.get(Schedule, model.schedule_id)
        route = db.session.get(Route, schedule.route_id) if schedule else None
        result.update({
            "vehicle_registration": vehicle.registration_no if vehicle else "",
            "driver_name": driver.name if driver else "",
            "route_name": route.route_name if route else ""
        })
    if isinstance(model, Schedule):
        route = db.session.get(Route, model.route_id)
        result["route_name"] = route.route_name if route else ""
    if isinstance(model, Student):
        route = db.session.get(Route, model.route_id) if model.route_id else None
        result["route_name"] = route.route_name if route else "Not assigned"
    if isinstance(model, Driver):
        vehicle = db.session.get(Vehicle, model.vehicle_id) if model.vehicle_id else None
        result["vehicle_registration"] = vehicle.registration_no if vehicle else "Not assigned"
    return result

@app.get("/api/health")
def health():
    try:
        db.session.execute(text("SELECT 1"))
        return ok({"database": "connected"}, "TMS API is running")
    except Exception as exc:
        return fail("API is running but database connection failed. Check backend/.env and MySQL.", 503)

@app.post("/api/auth/login")
def login():
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""
    user = User.query.filter_by(email=email).first()
    if not user or user.status != "Active" or not check_password_hash(user.password_hash, password):
        return fail("Invalid email or password.", 401)
    token = create_access_token(identity=str(user.user_id))   
    return ok({"access_token": token, "user": {"user_id": user.user_id, "name": user.name, "email": user.email, "role": user.role}}, "Login successful")

@app.get("/api/auth/me")
@jwt_required()
def me():
    user = get_current_user()
    if not user:
        return fail("Session expired or user not found.", 401)
    return ok({"user_id": user.user_id, "name": user.name, "email": user.email, "role": user.role})

RESOURCE_MODELS = {
    "vehicles": (Vehicle, ["registration_no", "type", "capacity", "status", "current_stop"]),
    "drivers": (Driver, ["user_id", "name", "contact", "license_no", "vehicle_id"]),
    "routes": (Route, ["route_name", "start_point", "end_point", "stops"]),
    "schedules": (Schedule, ["route_id", "departure_time", "arrival_time"]),
    "students": (Student, ["user_id", "name", "contact", "route_id"]),
    "trips": (Trip, ["vehicle_id", "driver_id", "schedule_id", "trip_date", "status", "current_stop"])
}

@app.get("/api/<resource>")
@jwt_required()
def list_resource(resource):
    if resource not in RESOURCE_MODELS:
        return fail("Unknown resource.", 404)
    user = get_current_user()
    if not user:
        return fail("Session expired or user not found.", 401)
    model, fields = RESOURCE_MODELS[resource]
    query = model.query
    if user.role == "Student" and resource == "students":
        query = query.filter_by(user_id=user.user_id)
    if user.role == "Driver" and resource == "drivers":
        query = query.filter_by(user_id=user.user_id)
    if user.role == "Driver" and resource == "trips":
        driver = Driver.query.filter_by(user_id=user.user_id).first()
        query = query.filter_by(driver_id=driver.driver_id) if driver else query.filter(False)
    search = request.args.get("search", "").strip()
    if search:
        searchable = [getattr(model, f) for f in fields if isinstance(getattr(model, f).type, (db.String, db.Text))]
        if searchable:
            from sqlalchemy import or_
            query = query.filter(or_(*[c.ilike(f"%{search}%") for c in searchable]))
    items = query.order_by(model.__table__.primary_key.columns.values()[0].name).all()
    return ok([serialize(x) for x in items])

@app.post("/api/<resource>")
@role_required("Admin")
def create_resource(resource):
    if resource not in RESOURCE_MODELS:
        return fail("Unknown resource.", 404)
    model, fields = RESOURCE_MODELS[resource]
    body = request.get_json(silent=True) or {}
    try:
        values = {f: normalize_value(f, body.get(f)) for f in fields if f in body}
    except ValueError:
        return fail("Invalid number, time (HH:MM:SS), or date (YYYY-MM-DD) format.", 400)
    if values.get("status") is None:
        values.pop("status", None)
    if resource == "vehicles" and (not values.get("registration_no") or not values.get("type") or int(values.get("capacity") or 0) < 1):
        return fail("Registration, vehicle type and a positive capacity are required.")
    if resource == "drivers" and (not values.get("name") or not values.get("license_no")):
        return fail("Driver name and license number are required.")
    if resource == "routes" and (not values.get("route_name") or not values.get("start_point") or not values.get("end_point")):
        return fail("Route name, start point and end point are required.")
    if resource == "schedules" and (not values.get("route_id") or not values.get("departure_time") or not values.get("arrival_time")):
        return fail("Route ID, departure time and arrival time are required.")
    if resource == "students" and not values.get("name"):
        return fail("Student name is required.")
    if resource == "trips" and (not values.get("vehicle_id") or not values.get("driver_id") or not values.get("schedule_id") or not values.get("trip_date")):
        return fail("Vehicle ID, driver ID, schedule ID and trip date are required.")
    try:
        item = model(**values)
        db.session.add(item)
        db.session.commit()
        return ok(serialize(item), "Record created", 201)
    except Exception:
        db.session.rollback()
        return fail("Could not create record. Check required fields, duplicate values and linked IDs.", 400)

@app.put("/api/<resource>/<int:item_id>")
@role_required("Admin", "Driver")
def update_resource(resource, item_id):
    if resource not in RESOURCE_MODELS:
        return fail("Unknown resource.", 404)
    user = get_current_user()
    if not user:
        return fail("Session expired or user not found.", 401)
    model, fields = RESOURCE_MODELS[resource]
    item = db.session.get(model, item_id)
    if not item:
        return fail("Record not found.", 404)
    if user.role == "Driver":
        driver = Driver.query.filter_by(user_id=user.user_id).first()
        if resource != "trips" or not driver or item.driver_id != driver.driver_id:
            return fail("Drivers can update only their own assigned trip.", 403)
        allowed = ["status", "current_stop"]
    else:
        allowed = fields
    body = request.get_json(silent=True) or {}
    try:
        for field in allowed:
            if field in body:
                val = normalize_value(field, body[field])
                if field == "status" and val is None:
                    continue
                setattr(item, field, val)
    except ValueError:
        return fail("Invalid number, time (HH:MM:SS), or date (YYYY-MM-DD) format.", 400)
    try:
        db.session.commit()
        return ok(serialize(item), "Record updated")
    except Exception:
        db.session.rollback()
        return fail("Could not update record. Check values and linked records.")

@app.delete("/api/<resource>/<int:item_id>")
@role_required("Admin")
def delete_resource(resource, item_id):
    if resource not in RESOURCE_MODELS:
        return fail("Unknown resource.", 404)
    model, _ = RESOURCE_MODELS[resource]
    item = db.session.get(model, item_id)
    if not item:
        return fail("Record not found.", 404)
    try:
        db.session.delete(item)
        db.session.commit()
        return ok(None, "Record deleted")
    except Exception:
        db.session.rollback()
        return fail("This record is linked to another record or an active trip and cannot be deleted.", 409)

@app.get("/api/dashboard")
@jwt_required()
def dashboard():
    user = get_current_user()
    if not user:
        return fail("Session expired or user not found.", 401)
    role = user.role
    if role in ("Admin", "Management"):
        return ok({
            "vehicles": Vehicle.query.count(),
            "drivers": Driver.query.count(),
            "routes": Route.query.count(),
            "students": Student.query.count(),
            "active_trips": Trip.query.filter(Trip.status.in_(["Assigned", "On Route", "Delayed"])).count(),
            "completed_trips": Trip.query.filter_by(status="Completed").count(),
            "recent_trips": [serialize(t) for t in Trip.query.order_by(Trip.trip_id.desc()).limit(5).all()]
        })
    if role == "Driver":
        driver = Driver.query.filter_by(user_id=user.user_id).first()
        trips = Trip.query.filter_by(driver_id=driver.driver_id).order_by(Trip.trip_date.desc()).all() if driver else []
        return ok({"assigned_trips": [serialize(t) for t in trips]})
    student = Student.query.filter_by(user_id=user.user_id).first()
    route_id = student.route_id if student else None
    trips = []
    if route_id:
        trips = [serialize(t) for t in Trip.query.join(Schedule).filter(Schedule.route_id == route_id).order_by(Trip.trip_date.desc()).limit(10).all()]
    return ok({"student": serialize(student) if student else None, "trips": trips})

@app.get("/api/reports/summary")
@role_required("Admin", "Management")
def reports():
    return ok({
        "vehicles_by_status": [{"status": s, "count": Vehicle.query.filter_by(status=s).count()} for s in ["Available", "Assigned", "On Route", "Maintenance"]],
        "trips_by_status": [{"status": s, "count": Trip.query.filter_by(status=s).count()} for s in ["Scheduled", "Assigned", "On Route", "Delayed", "Completed"]]
    })

@app.errorhandler(404)
def not_found(_):
    return fail("API endpoint not found.", 404)

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=True)
