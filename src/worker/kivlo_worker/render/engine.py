"""Render engine contract. Engines are swappable behind this interface so the
pipeline never cares which renderer produced the MP4."""
from dataclasses import dataclass, field
from typing import Callable, Protocol

ProgressFn = Callable[[float], None]  # fraction 0..1


class RenderError(Exception):
    """Terminal render failure (retried by the job loop like everything else)."""


@dataclass
class RenderStats:
    seconds: float           # video length rendered
    frames: int
    wall_seconds: float      # total render+encode time
    peak_rss_mb: float = 0.0 # peak combined RSS of renderer processes, if measurable
    extra: dict = field(default_factory=dict)


class RenderEngine(Protocol):
    """render() writes a finished MP4 to output_path or raises RenderError."""

    name: str

    def render(
        self,
        plan: dict,             # story plan (see src/shared storyPlan schema)
        output_path: str,
        audio_path: str | None = None,   # muxed under the video when given
        on_progress: ProgressFn | None = None,
    ) -> RenderStats: ...
