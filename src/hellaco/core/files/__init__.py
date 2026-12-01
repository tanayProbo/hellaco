"""File / Attachment Platform (Initiative E, Slice 2.4).

Public API::

    from hellaco.core.files import FileMeta, FilePipeline, FileMetaStore
    from hellaco.core.files import LocalStorageProvider, NoOpScanner
    from hellaco.core.files import ContentExtractor, StorageProvider, VirusScanHook
"""

from hellaco.core.files.store import (
    ContentExtractor,
    FileMeta,
    FileMetaStore,
    FilePipeline,
    LocalStorageProvider,
    NoOpScanner,
    ScanResult,
    StorageProvider,
    VirusScanHook,
)

__all__ = [
    "ContentExtractor",
    "FileMeta",
    "FileMetaStore",
    "FilePipeline",
    "LocalStorageProvider",
    "NoOpScanner",
    "ScanResult",
    "StorageProvider",
    "VirusScanHook",
]
