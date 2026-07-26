# -*- coding: utf-8 -*-
"""ORM 公共基类（业务模型定义在各业务模块内）"""
from app.orm.base import Base, AssociationBase, DeclarativeRoot

__all__ = ["Base", "AssociationBase", "DeclarativeRoot"]
