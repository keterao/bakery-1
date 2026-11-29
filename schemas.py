from pydantic import BaseModel

class UserCreate(BaseModel):
    username: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class BookingCreate(BaseModel):
    client_name: str
    client_phone: str
    table_id: int
    booking_date: str
    booking_time: str

class CustomOrderCreate(BaseModel):
    cake_base: str
    layers: int
    inscription_text: str = ""
    details: str

class FeedbackCreate(BaseModel):
    name: str
    contact: str
    message: str

class OrderCreate(BaseModel):
    items: str
    total_price: int