from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
import os
import models, schemas, auth
from database import SessionLocal, engine

models.Base.metadata.create_all(bind=engine)
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.post("/api/register")
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Пользователь уже существует")
    
    hashed_pw = auth.get_password_hash(user.password)
    new_user = models.User(username=user.username, hashed_password=hashed_pw)
    db.add(new_user)
    db.commit()
    return {"message": "Успешно зарегистрирован"}

@app.post("/api/login")
def login(user: schemas.UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.username == user.username).first()
    if not db_user or not auth.verify_password(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    
    token = auth.create_access_token(data={"sub": db_user.username})
    return {"access_token": token}

@app.post("/api/booking")
def create_booking(booking: schemas.BookingCreate, username: str = Depends(auth.get_current_user_id), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == username).first()
    new_booking = models.Booking(user_id=user.id, **booking.model_dump())
    db.add(new_booking)
    db.commit()
    return {"message": "Столик успешно забронирован!"}

@app.post("/api/custom-order")
def create_custom_order(order: schemas.CustomOrderCreate, username: str = Depends(auth.get_current_user_id), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == username).first()
    new_order = models.CustomOrder(user_id=user.id, **order.model_dump())
    db.add(new_order)
    db.commit()
    return {"message": "Кастомный заказ принят!"}

@app.post("/api/feedback")
def create_feedback(feedback: schemas.FeedbackCreate, username: str = Depends(auth.get_current_user_id), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == username).first()
    new_feedback = models.Feedback(user_id=user.id, **feedback.model_dump())
    db.add(new_feedback)
    db.commit()
    return {"message": "Отзыв сохранен!"}

@app.post("/api/orders")
def create_order(order: schemas.OrderCreate, username: str = Depends(auth.get_current_user_id), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == username).first()
    new_order = models.MenuOrder(user_id=user.id, items=order.items, total_price=order.total_price)
    db.add(new_order)
    db.commit()
    return {"message": "Заказ успешно оформлен и сохранен в базе!"}

@app.get("/api/my-data")
def get_my_data(username: str = Depends(auth.get_current_user_id), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    
    bookings = db.query(models.Booking).filter(models.Booking.user_id == user.id).all()
    menu_orders = db.query(models.MenuOrder).filter(models.MenuOrder.user_id == user.id).all()
    custom_orders = db.query(models.CustomOrder).filter(models.CustomOrder.user_id == user.id).all()
    
    return {"username": user.username, "bookings": bookings, "menu_orders": menu_orders, "custom_orders": custom_orders}

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")

@app.get("/")
def read_root():
    return FileResponse(os.path.join(FRONTEND_DIR, "main_page.html"))

app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")