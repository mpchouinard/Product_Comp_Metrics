from sqlalchemy import create_engine, Column, Integer, String, Float, JSON, DateTime
from sqlalchemy.orm import declarative_base, sessionmaker
import datetime

DATABASE_URL = "sqlite:///./comp_metrics.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class SearchRecord(Base):
    __tablename__ = "searches"
    id = Column(Integer, primary_key=True, index=True)
    keyword = Column(String, index=True)
    cleaned_keyword = Column(String)
    precision = Column(String)
    competition_score = Column(Float)
    competition_label = Column(String)
    result = Column(JSON)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    Base.metadata.create_all(bind=engine)
