"""
Database initialization script for SPA (Sephora Personal Assistant)
Creates all necessary tables in MySQL database
"""
import sys
import pymysql
from sqlalchemy import create_engine, text
from app.core.config import settings
from app.db.session import Base
from app.models.user import User
from app.models.user_credentials import UserCredentials
from app.models.incident import Incident
from app.models.meeting import Meeting
from app.models.note import Note
from app.models.quick_link import QuickLink
from app.models.sprint_goal import SprintGoal
from app.models.task import Task
from app.models.reminder import Reminder


def create_database():
    """Check if we can connect to the database"""
    print("Checking database connection...")

    try:
        engine = create_engine(settings.DATABASE_URL)
        with engine.connect() as conn:
            result = conn.execute(text("SELECT DATABASE()"))
            db_name = result.fetchone()[0]
            print(f"✓ Connected to database: {db_name}")
        engine.dispose()
        return True
    except Exception as e:
        print(f"✗ Database connection failed: {e}")
        return False


def create_tables():
    """Create all tables"""
    print("\nCreating tables...")

    engine = create_engine(settings.DATABASE_URL)

    try:
        # Create all tables
        Base.metadata.create_all(bind=engine)
        print("✓ All tables created successfully")

        # List created tables
        with engine.connect() as conn:
            result = conn.execute(text("SHOW TABLES"))
            tables = [row[0] for row in result]
            print(f"\n✓ Created {len(tables)} tables:")
            for table in tables:
                print(f"  - {table}")

    except Exception as e:
        print(f"✗ Error creating tables: {e}")
        sys.exit(1)
    finally:
        engine.dispose()


def create_demo_user():
    """Create a demo user for testing"""
    from app.core.security import get_password_hash

    engine = create_engine(settings.DATABASE_URL)

    try:
        with engine.connect() as conn:
            # Check if demo user exists
            result = conn.execute(text("SELECT id FROM users WHERE email = 'demo@sephora.com'"))
            exists = result.fetchone()

            if not exists:
                print("\nCreating demo user...")
                hashed_password = get_password_hash("demo123")

                conn.execute(text("""
                    INSERT INTO users (id, email, name, hashed_password, is_active, is_superuser)
                    VALUES (:id, :email, :name, :hashed_password, :is_active, :is_superuser)
                """), {
                    "id": "demo-user-1",
                    "email": "demo@sephora.com",
                    "name": "Demo User",
                    "hashed_password": hashed_password,
                    "is_active": True,
                    "is_superuser": False
                })
                conn.commit()

                print("✓ Demo user created:")
                print("  Email: demo@sephora.com")
                print("  Password: demo123")
            else:
                print("\n✓ Demo user already exists")
                print("  Email: demo@sephora.com")

    except Exception as e:
        print(f"✗ Error creating demo user: {e}")
    finally:
        engine.dispose()


if __name__ == "__main__":
    print("=" * 60)
    print("SPA Database Initialization")
    print("=" * 60)

    try:
        # Step 1: Check database connection
        if not create_database():
            sys.exit(1)

        # Step 2: Create tables
        create_tables()

        # Step 3: Create demo user
        create_demo_user()

        print("\n" + "=" * 60)
        print("✓ Database initialization completed successfully!")
        print("=" * 60)

    except Exception as e:
        print(f"\n✗ Initialization failed: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
