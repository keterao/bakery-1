from sqlalchemy import Column, Integer, String, Text
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    hashed_password = Column(String)

class Booking(Base):
    __tablename__ = "bookings"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    client_name = Column(String)
    client_phone = Column(String)
    table_id = Column(Integer)
    booking_date = Column(String)
    booking_time = Column(String)

class CustomOrder(Base):
    __tablename__ = "custom_orders"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    cake_base = Column(String)
    layers = Column(Integer)
    inscription_text = Column(String, nullable=True)
    details = Column(Text)

class Feedback(Base):
    __tablename__ = "feedbacks"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    name = Column(String)
    contact = Column(String)
    message = Column(Text)

class MenuOrder(Base):
    __tablename__ = "menu_orders"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, index=True)
    items = Column(Text)
    total_price = Column(Integer)