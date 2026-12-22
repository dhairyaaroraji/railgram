from timetrack.providers.base import DataTrustLevel
from timetrack.providers.local_provider import (
    LocalPNRProvider,
    LocalRailwayDataProvider,
    LocalStationDataProvider,
    LocalTrainStatusProvider,
)


def get_railway_provider():
    return LocalRailwayDataProvider()


def get_status_provider():
    return LocalTrainStatusProvider()


def get_pnr_provider():
    return LocalPNRProvider()


def get_station_provider():
    return LocalStationDataProvider()


def get_provider_status_summary(config: dict) -> dict:
    """Report active adapters, not the presence of generic API credentials.

    The current provider factory uses local timetable/demo adapters. A configured
    base URL or key alone cannot make live status or PNR data authoritative.
    """
    return {
        'schedule_provider': {
            'name': 'Local Scheduled Timetable Catalog',
            'data_status': DataTrustLevel.SCHEDULED.value,
            'configured': True,
        },
        'live_status_provider': {
            'name': 'CRIS/NTES approved adapter required',
            'data_status': DataTrustLevel.UNAVAILABLE.value,
            'configured': False,
            'approval_required': True,
            'adapter_ready': False,
        },
        'pnr_provider': {
            'name': 'IRCTC-approved PNR adapter required',
            'data_status': DataTrustLevel.SIMULATED.value,
            'configured': False,
            'approval_required': True,
            'adapter_ready': False,
        },
        'ai_provider': {
            'name': f"Google Gemini ({config.get('GEMINI_MODEL', 'gemini-2.5-flash')})" if config.get('GEMINI_API_KEY') else 'Deterministic Offline Fallback',
            'configured': bool(config.get('GEMINI_API_KEY')),
            'adaption_seam_available': bool(config.get('ADAPTION_API_KEY') and config.get('ADAPTION_MODEL')),
        },
    }
