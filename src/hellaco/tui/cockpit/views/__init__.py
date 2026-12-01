"""View registry — maps view_id → CockpitView subclass.

Wave-3 agents: import your class here and add it to VIEW_REGISTRY.
The canonical class names are fixed — do not rename them.
"""

from __future__ import annotations

from hellaco.tui.cockpit.base import CockpitView
from hellaco.tui.cockpit.views.agents import AgentsView
from hellaco.tui.cockpit.views.approvals import ApprovalsView
from hellaco.tui.cockpit.views.audit import AuditView
from hellaco.tui.cockpit.views.chat import ChatView
from hellaco.tui.cockpit.views.connections import ConnectionsView
from hellaco.tui.cockpit.views.dashboard import DashboardView
from hellaco.tui.cockpit.views.governance import GovernanceView
from hellaco.tui.cockpit.views.memory import MemoryView
from hellaco.tui.cockpit.views.resources import ResourcesView
from hellaco.tui.cockpit.views.settings import SettingsView
from hellaco.tui.cockpit.views.skills import SkillsView
from hellaco.tui.cockpit.views.tasks import TasksView

VIEW_REGISTRY: dict[str, type[CockpitView]] = {
    "chat":        ChatView,
    "dashboard":   DashboardView,
    "agents":      AgentsView,
    "tasks":       TasksView,
    "approvals":   ApprovalsView,
    "governance":  GovernanceView,
    "memory":      MemoryView,
    "skills":      SkillsView,
    "audit":       AuditView,
    "resources":   ResourcesView,
    "connections": ConnectionsView,
    "settings":    SettingsView,
}

__all__ = [
    "VIEW_REGISTRY",
    "CockpitView",
    "ChatView",
    "DashboardView",
    "AgentsView",
    "TasksView",
    "ApprovalsView",
    "GovernanceView",
    "MemoryView",
    "SkillsView",
    "AuditView",
    "ResourcesView",
    "ConnectionsView",
    "SettingsView",
]
