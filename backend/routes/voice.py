"""
Synapse Health — Voice Transcription Route
Accepts audio files and returns transcripts.
Primary: mock implementation. Production: forward to Whisper API.
"""

from fastapi import APIRouter, UploadFile, File, Form
from typing import Optional

router = APIRouter()


@router.post("/voice/transcribe")
async def transcribe_audio(
    audio: UploadFile = File(...),
    language: Optional[str] = Form("en"),
):
    """
    Transcribe audio to text.

    In production, this would:
    1. Accept the audio blob
    2. Forward to OpenAI Whisper API / local Whisper model
    3. Return the transcript

    Currently returns a mock transcript for demo purposes.
    """
    # Read audio data (would be sent to Whisper in prod)
    audio_data = await audio.read()
    file_size = len(audio_data)

    # Mock transcripts based on language
    mock_transcripts = {
        "en": "I have been experiencing a sharp pain in my chest area since this morning. It gets worse when I breathe deeply.",
        "hi": "मुझे सुबह से सीने में तेज दर्द हो रहा है। गहरी सांस लेने पर और बढ़ जाता है।",
        "te": "ఈ ఉదయం నుండి నా ఛాతీలో తీవ్రమైన నొప్పి ఉంది. లోతుగా శ్వాస తీసుకున్నప్పుడు మరింత తీవ్రమవుతుంది.",
    }

    return {
        "transcript": mock_transcripts.get(language, mock_transcripts["en"]),
        "language": language,
        "confidence": 0.92,
        "audio_size_bytes": file_size,
        "engine": "whisper_mock",
    }
