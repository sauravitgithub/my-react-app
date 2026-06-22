# add_data.py
from main import SessionLocal, Customer, Lead, Task, User
import bcrypt

def add_sample_data():
    db = SessionLocal()
    try:
        # 1. Customers Add Karein
        customers = [
            Customer(name="Rahul Kulkarni", email="rahulkulkarni76@gmail.com", role="Client", status="Active"),
            Customer(name="Kajal Singh", email="kajalsingh@gmail.com", role="Client", status="Active"),
            Customer(name="Raj Mishra", email="rajmishra776@gmail.com", role="Corporate", status="Active"),
            Customer(name="Sonia Pawar", email="soniapawar@yahoo.com", role="Client", status="Active"),
            Customer(name="Amit Sharma", email="amitsharma@gmail.com", role="Client", status="Active"),
            Customer(name="Priya Patel", email="priyapatel@gmail.com", role="VIP", status="Active"),
            Customer(name="Vikram Singh", email="vikramsingh@gmail.com", role="Corporate", status="Active"),
            Customer(name="Neha Gupta", email="nehagupta@gmail.com", role="Client", status="Active"),
            Customer(name="Rohit Kumar", email="rohitkumar@gmail.com", role="Client", status="Active"),
            Customer(name="Ananya Reddy", email="ananyareddy@gmail.com", role="VIP", status="Active"),
        ]
        for c in customers:
            existing = db.query(Customer).filter(Customer.email == c.email).first()
            if not existing:
                db.add(c)
        print("✅ Customers added!")
        
        # 2. Leads Add Karein
        leads = [
            Lead(name="Amit Sharma", email="amitsharma@gmail.com", status="Contacted", source="Website"),
            Lead(name="Sonali Yadav", email="sonaliyadav23@gmail.com", status="Proposal Sent", source="Referral"),
            Lead(name="Radhika Sharma", email="radhikasharma43@gmail.com", status="Won", source="Social Media"),
            Lead(name="Rahul Mishra", email="rahulmishra@yahoo.com", status="Lost", source="Email"),
            Lead(name="Shruti Patil", email="shrutipatil@gmail.com", status="Won", source="Website"),
        ]
        for l in leads:
            existing = db.query(Lead).filter(Lead.email == l.email).first()
            if not existing:
                db.add(l)
        print("✅ Leads added!")
        
        # 3. Tasks Add Karein
        tasks = [
            Task(title="Follow up with Acme Corp", priority="High", status="Pending"),
            Task(title="Prepare project proposal", priority="Medium", status="Pending"),
            Task(title="Update customer database", priority="Low", status="Completed"),
            Task(title="Send meeting invitation", priority="High", status="Pending"),
            Task(title="Review Q4 sales report", priority="Medium", status="Pending"),
        ]
        for t in tasks:
            db.add(t)
        print("✅ Tasks added!")
        
        # 4. Admin User
        admin = User(
            username="admin",
            hashed_password=bcrypt.hashpw("admin123".encode('utf-8'), bcrypt.gensalt()).decode('utf-8'),
            role="Admin"
        )
        existing_admin = db.query(User).filter(User.username == "admin").first()
        if not existing_admin:
            db.add(admin)
        print("✅ Admin user added!")
        
        db.commit()
        
        # Show counts
        print("\n📊 ===== DATABASE SUMMARY ===== 📊")
        print(f"👥 Total Customers: {db.query(Customer).count()}")
        print(f"🔥 Total Leads: {db.query(Lead).count()}")
        print(f"✅ Total Tasks: {db.query(Task).count()}")
        print("=" * 40)
        
    except Exception as e:
        print(f"❌ Error: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    add_sample_data()