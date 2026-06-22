from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
import os
from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel
from typing import Optional
from datetime import datetime, timedelta
import hashlib
import jwt

# ============================================
# JWT Config
# ============================================
SECRET_KEY = "crm360-super-secret-key-change-in-production"
ALGORITHM = "HS256"
TOKEN_EXPIRE_HOURS = 24

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def create_token(data: dict) -> str:
    payload = data.copy()
    payload["exp"] = datetime.utcnow() + timedelta(hours=TOKEN_EXPIRE_HOURS)
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str) -> dict:
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

# ============================================
# Database Setup
# ============================================
DATABASE_URL = "sqlite:///./crm.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# ============================================
# Models
# ============================================
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    password_hash = Column(String)
    role = Column(String, default="Employee")
    created_at = Column(String, default=lambda: datetime.now().strftime("%Y-%m-%d"))

class Customer(Base):
    __tablename__ = "customers"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True)
    role = Column(String, default="Standard")
    status = Column(String, default="Active")
    created_at = Column(String, default=lambda: datetime.now().strftime("%Y-%m-%d"))

class Lead(Base):
    __tablename__ = "leads"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String)
    status = Column(String, default="New")
    source = Column(String, default="Website")
    assigned_to = Column(String, nullable=True)
    follow_up_date = Column(String, nullable=True)
    created_at = Column(String, default=lambda: datetime.now().strftime("%Y-%m-%d"))

class Task(Base):
    __tablename__ = "tasks"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    priority = Column(String, default="Medium")
    status = Column(String, default="Pending")
    created_at = Column(String, default=lambda: datetime.now().strftime("%Y-%m-%d"))

class Meeting(Base):
    __tablename__ = "meetings"
    id = Column(Integer, primary_key=True, index=True)
    clientName = Column(String)
    date = Column(String)
    time = Column(String)
    type = Column(String, default="Online")
    created_at = Column(String, default=lambda: datetime.now().strftime("%Y-%m-%d"))

Base.metadata.create_all(bind=engine)

# ============================================
# Pydantic Schemas
# ============================================
class RegisterRequest(BaseModel):
    username: str
    password: str
    role: Optional[str] = "Employee"

class LoginRequest(BaseModel):
    username: str
    password: str

class CustomerCreate(BaseModel):
    name: str
    email: str
    role: Optional[str] = "Standard"
    status: Optional[str] = "Active"

class LeadCreate(BaseModel):
    name: str
    email: str
    stage: Optional[str] = "New"
    source: Optional[str] = "Website"
    assignedTo: Optional[str] = None
    followUpDate: Optional[str] = None

class TaskCreate(BaseModel):
    title: str
    priority: Optional[str] = "Medium"
    status: Optional[str] = "Pending"

class MeetingCreate(BaseModel):
    clientName: str
    date: str
    time: str
    type: Optional[str] = "Online"

# ============================================
# FastAPI App
# ============================================
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ============================================
# AUTH ROUTES
# ============================================
@app.post("/api/register")
def register(data: RegisterRequest, db: Session = Depends(get_db)):
    existing = db.query(User).filter(User.username == data.username).first()
    if existing:
        raise HTTPException(status_code=400, detail="Username already exists")
    user = User(
        username=data.username,
        password_hash=hash_password(data.password),
        role=data.role
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"message": "Account created successfully!"}

@app.post("/api/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.username == data.username).first()
    if not user or user.password_hash != hash_password(data.password):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    # ✅ Token contains the real user's name and role from DB
    token = create_token({
        "id": user.id,
        "username": user.username,
        "role": user.role
    })
    return {
        "token": token,
        "username": user.username,
        "role": user.role
    }

@app.get("/api/me")
def get_me(token: str, db: Session = Depends(get_db)):
    payload = decode_token(token)
    user = db.query(User).filter(User.id == payload["id"]).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return {"id": user.id, "username": user.username, "role": user.role}

# ============================================
# DASHBOARD STATS
# ============================================
@app.get("/api/dashboard/stats")
def get_stats(db: Session = Depends(get_db)):
    try:
        total_customers = db.query(Customer).count()
        total_leads = db.query(Lead).count()
        won_leads = db.query(Lead).filter(Lead.status == "Won").count()
        conversion_rate = round((won_leads / total_leads * 100), 1) if total_leads > 0 else 0.0
        pending_tasks = db.query(Task).filter(Task.status != "Completed").count()
        total_meetings = db.query(Meeting).count()
        return {
            "total_customers": total_customers,
            "total_leads": total_leads,
            "conversion_rate": f"{conversion_rate}%",
            "active_tasks": pending_tasks,
            "total_meetings": total_meetings
        }
    except Exception as e:
        print(f"Error: {e}")
        return {"total_customers": 0, "total_leads": 0, "conversion_rate": "0%", "active_tasks": 0, "total_meetings": 0}

# ============================================
# CUSTOMERS
# ============================================
@app.get("/api/customers")
def get_customers(db: Session = Depends(get_db)):
    return db.query(Customer).all()

@app.post("/api/customers")
def create_customer(customer: CustomerCreate, db: Session = Depends(get_db)):
    new = Customer(name=customer.name, email=customer.email, role=customer.role, status=customer.status)
    db.add(new)
    db.commit()
    db.refresh(new)
    return new

@app.put("/api/customers/{customer_id}")
def update_customer(customer_id: int, data: CustomerCreate, db: Session = Depends(get_db)):
    c = db.query(Customer).filter(Customer.id == customer_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Not found")
    c.name = data.name
    c.email = data.email
    c.role = data.role
    c.status = data.status
    db.commit()
    db.refresh(c)
    return {"message": "Customer updated!", **c.__dict__}

@app.delete("/api/customers/{customer_id}")
def delete_customer(customer_id: int, db: Session = Depends(get_db)):
    c = db.query(Customer).filter(Customer.id == customer_id).first()
    if c:
        db.delete(c)
        db.commit()
    return {"message": "Deleted"}

# ============================================
# LEADS
# ============================================
@app.get("/api/leads")
def get_leads(db: Session = Depends(get_db)):
    leads = db.query(Lead).all()
    return [{"id": l.id, "name": l.name, "email": l.email, "stage": l.status,
             "source": l.source, "assignedTo": l.assigned_to,
             "followUpDate": l.follow_up_date, "created_at": l.created_at} for l in leads]

@app.post("/api/leads")
def create_lead(lead: LeadCreate, db: Session = Depends(get_db)):
    new = Lead(name=lead.name, email=lead.email, status=lead.stage,
               source=lead.source, assigned_to=lead.assignedTo, follow_up_date=lead.followUpDate)
    db.add(new)
    db.commit()
    db.refresh(new)
    return {"message": "Lead added!"}

@app.put("/api/leads/{lead_id}")
def update_lead(lead_id: int, lead: LeadCreate, db: Session = Depends(get_db)):
    l = db.query(Lead).filter(Lead.id == lead_id).first()
    if not l:
        raise HTTPException(status_code=404, detail="Not found")
    l.name = lead.name
    l.email = lead.email
    l.status = lead.stage
    l.source = lead.source
    l.assigned_to = lead.assignedTo
    l.follow_up_date = lead.followUpDate
    if lead.stage == "Won":
        existing = db.query(Customer).filter(Customer.email == lead.email).first()
        if not existing:
            db.add(Customer(name=lead.name, email=lead.email))
    db.commit()
    return {"message": "Lead updated!"}

@app.delete("/api/leads/{lead_id}")
def delete_lead(lead_id: int, db: Session = Depends(get_db)):
    l = db.query(Lead).filter(Lead.id == lead_id).first()
    if l:
        db.delete(l)
        db.commit()
    return {"message": "Deleted"}

# ============================================
# TASKS
# ============================================
@app.get("/api/tasks")
def get_tasks(db: Session = Depends(get_db)):
    return db.query(Task).all()

@app.post("/api/tasks")
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    new = Task(title=task.title, priority=task.priority, status=task.status)
    db.add(new)
    db.commit()
    db.refresh(new)
    return new

@app.put("/api/tasks/{task_id}")
def update_task(task_id: int, task: TaskCreate, db: Session = Depends(get_db)):
    t = db.query(Task).filter(Task.id == task_id).first()
    if t:
        t.title = task.title
        t.priority = task.priority
        t.status = task.status
        db.commit()
        db.refresh(t)
    return t

@app.delete("/api/tasks/{task_id}")
def delete_task(task_id: int, db: Session = Depends(get_db)):
    t = db.query(Task).filter(Task.id == task_id).first()
    if t:
        db.delete(t)
        db.commit()
    return {"message": "Deleted"}

# ============================================
# MEETINGS
# ============================================
@app.get("/api/meetings")
def get_meetings(db: Session = Depends(get_db)):
    return db.query(Meeting).all()

@app.post("/api/meetings")
def create_meeting(meeting: MeetingCreate, db: Session = Depends(get_db)):
    new = Meeting(clientName=meeting.clientName, date=meeting.date, time=meeting.time, type=meeting.type)
    db.add(new)
    db.commit()
    db.refresh(new)
    return new

@app.delete("/api/meetings/{meeting_id}")
def delete_meeting(meeting_id: int, db: Session = Depends(get_db)):
    m = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if m:
        db.delete(m)
        db.commit()
    return {"message": "Deleted"}

# ============================================
# STARTUP - Seed Data
# ============================================
@app.on_event("startup")
def init_db():
    db = SessionLocal()
    try:
        if db.query(Customer).count() == 0:
            for c in [
                Customer(name="Rahul Kulkarni", email="rahulkulkarni76@gmail.com"),
                Customer(name="Kajal Singh", email="kajalsingh@gmail.com"),
                Customer(name="Raj Mishra", email="rajmishra776@gmail.com"),
                Customer(name="Sonia Pawar", email="soniapawar@yahoo.com"),
                Customer(name="Amit Sharma", email="amitsharma@gmail.com"),
                Customer(name="Priya Patel", email="priyapatel@gmail.com"),
                Customer(name="Vikram Singh", email="vikramsingh@gmail.com"),
                Customer(name="Neha Gupta", email="nehagupta@gmail.com"),
                Customer(name="Rohit Kumar", email="rohitkumar@gmail.com"),
                Customer(name="Ananya Reddy", email="ananyareddy@gmail.com"),
            ]: db.add(c)
            db.commit()
            print("✅ 10 Customers seeded")

        if db.query(Lead).count() == 0:
            for l in [
                Lead(name="Amit Sharma", email="amitsharma@gmail.com", status="Contacted"),
                Lead(name="Sonali Yadav", email="sonaliyadav23@gmail.com", status="Proposal Sent"),
                Lead(name="Radhika Sharma", email="radhikasharma43@gmail.com", status="Won"),
                Lead(name="Rahul Mishra", email="rahulmishra@yahoo.com", status="Lost"),
                Lead(name="Shruti Patil", email="shrutipatil@gmail.com", status="Won"),
            ]: db.add(l)
            db.commit()
            print("✅ 5 Leads seeded")

        if db.query(Task).count() == 0:
            for t in [
                Task(title="Follow up with Acme Corp", priority="High", status="Pending"),
                Task(title="Prepare project proposal", priority="Medium", status="Pending"),
                Task(title="Update customer database", priority="Low", status="Completed"),
                Task(title="Send meeting invitation", priority="High", status="Pending"),
                Task(title="Review Q4 sales report", priority="Medium", status="Pending"),
            ]: db.add(t)
            db.commit()
            print("✅ 5 Tasks seeded")

        print(f"\n📊 DB: {db.query(Customer).count()} customers | {db.query(Lead).count()} leads | {db.query(Task).count()} tasks")
    except Exception as e:
        print(f"❌ Startup error: {e}")
    finally:
        db.close()

# ============================================
# SERVE REACT FRONTEND
# ============================================
if os.path.exists("static"):
    app.mount("/assets", StaticFiles(directory="static/assets"), name="assets")

    # This catch-all route must be the last one defined
    @app.get("/{catchall:path}")
    def serve_react_app(catchall: str):
        filepath = os.path.join("static", catchall)
        if os.path.exists(filepath) and os.path.isfile(filepath):
            return FileResponse(filepath)
        return FileResponse("static/index.html")

if __name__ == "__main__":
    import uvicorn
    # When running locally, default to 8000, but allow PORT env var
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)