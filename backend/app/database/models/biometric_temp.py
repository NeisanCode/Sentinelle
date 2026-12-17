from datetime import datetime
from enum import StrEnum

from pgvector.sqlalchemy import Vector
from sqlalchemy import (
    BigInteger,
    CheckConstraint,
    DateTime,
    Enum,
    Index,
    Integer,
    Text,
    func,
    text,
)
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


class Base(DeclarativeBase):
    pass


class PersonType(StrEnum):
    STUDENT = "student"
    STAFF = "staff"
    VISITOR = "visitor"


class TemplateStatus(StrEnum):
    ACTIVE = "active"
    REVOKED = "revoked"
    SUPERSEDED = "superseded"


class BiometricTemplate(Base):
    __tablename__ = "biometric_templates"
    __table_args__ = (
        CheckConstraint(
            "embedding_dim = 512",
            name="ck_biometric_templates_embedding_dim",
        ),
        # One active template per person (pilot phase)
        Index(
            "uq_active_person",
            "person_id", "person_type",
            unique=True,
            postgresql_where=text("status = 'active'"),
        ),
        {"schema": "recognition"},
    )

    id: Mapped[int] = mapped_column(
        BigInteger, primary_key=True, autoincrement=True
    )

    # Identity reference: internal identifier, no foreign key
    person_id: Mapped[str] = mapped_column(Text, nullable=False)
    person_type: Mapped[PersonType] = mapped_column(
        Enum(
            PersonType,
            name="person_type_enum",
            schema="recognition",
            values_callable=lambda x: [e.value for e in x],
        ),
        nullable=False,
    )

    # Template
    embedding: Mapped[list[float]] = mapped_column(Vector(512), nullable=False)
    model_version: Mapped[str] = mapped_column(Text, nullable=False)
    embedding_dim: Mapped[int] = mapped_column(
        Integer, nullable=False, default=512
    )

    # Lifecycle
    status: Mapped[TemplateStatus] = mapped_column(
        Enum(
            TemplateStatus,
            name="template_status_enum",
            schema="recognition",
            values_callable=lambda x: [e.value for e in x],
        ),
        nullable=False,
        default=TemplateStatus.ACTIVE,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    revoked_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
