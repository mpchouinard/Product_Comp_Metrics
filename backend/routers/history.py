from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from database import get_db, SearchRecord

router = APIRouter(prefix="/api", tags=["history"])


@router.get("/history")
def get_history(db: Session = Depends(get_db)):
    records = (
        db.query(SearchRecord)
        .order_by(SearchRecord.created_at.desc())
        .limit(50)
        .all()
    )
    return [
        {
            "id": r.id,
            "keyword": r.keyword,
            "cleaned_keyword": r.cleaned_keyword,
            "precision": r.precision,
            "competition_score": r.competition_score,
            "competition_label": r.competition_label,
            "created_at": r.created_at.isoformat(),
        }
        for r in records
    ]


@router.get("/history/{record_id}")
def get_history_item(record_id: int, db: Session = Depends(get_db)):
    record = db.query(SearchRecord).filter(SearchRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    return {**record.result, "id": record.id, "created_at": record.created_at.isoformat()}


@router.delete("/history/{record_id}")
def delete_history_item(record_id: int, db: Session = Depends(get_db)):
    record = db.query(SearchRecord).filter(SearchRecord.id == record_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    db.delete(record)
    db.commit()
    return {"ok": True}


@router.delete("/history")
def clear_history(db: Session = Depends(get_db)):
    db.query(SearchRecord).delete()
    db.commit()
    return {"ok": True}
