from fastapi import FastAPI
from sqlalchemy import create_engine, Column, Integer, String
from sqlalchemy.orm import sessionmaker, declarative_base

app = FastAPI()

# -------------------------
# Database Setup
# -------------------------
DATABASE_URL = "mysql+pymysql://root:pass@127.0.0.1:3306/testdb"


engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(bind=engine)
Base = declarative_base()


# Sample Model
class Item(Base):
    __tablename__ = "items"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), index=True)
    description = Column(String(200))


# Create table if not exists
Base.metadata.create_all(bind=engine)


# -------------------------
# Routes
# -------------------------
@app.get("/")
def root():
    return {"message": "FastAPI + Docker MySQL is running!"}


@app.post("/items")
def create_item(name: str, description: str = ""):
    db = SessionLocal()
    item = Item(name=name, description=description)
    db.add(item)
    db.commit()
    db.refresh(item)
    db.close()
    return item


@app.get("/items")
def list_items():
    db = SessionLocal()
    items = db.query(Item).all()
    db.close()
    return items
