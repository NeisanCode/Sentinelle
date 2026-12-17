from datetime import datetime
from enum import StrEnum

from sqlalchemy import (
    Boolean,
    DateTime,
    Enum,
    Integer,
    Text,
    func,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


# ============================================================
# Enums
# ============================================================

class CameraRole(StrEnum):
    ENTRANCE = "entrance"
    EXIT = "exit"
    INTERIOR = "interior"
    ROOM = "room"


# ============================================================
# Models — owned by the external API
# ============================================================

class Camera(Base):
    __tablename__ = "cameras"
    __table_args__ = {"schema": "public"}

    camera_id: Mapped[str] = mapped_column(Text, primary_key=True)
    zone_id: Mapped[str] = mapped_column(Text, nullable=False)
    role: Mapped[CameraRole] = mapped_column(
        Enum(
            CameraRole,
            name="camera_role_enum",
            schema="public",
            values_callable=lambda x: [e.value for e in x],
        ),
        nullable=False,
    )
    rtsp_ref: Mapped[str] = mapped_column(Text, nullable=False)
    enabled: Mapped[bool] = mapped_column(
        Boolean, nullable=False, default=True
    )


class Setting(Base):
    __tablename__ = "settings"
    __table_args__ = {"schema": "public"}

    key: Mapped[str] = mapped_column(Text, primary_key=True)
    value: Mapped[str] = mapped_column(Text, nullable=False)
    threshold_version: Mapped[int] = mapped_column(
        Integer, nullable=False, default=1
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
