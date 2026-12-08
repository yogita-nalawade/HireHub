
from rest_framework import serializers
from django.utils import timezone

from .models import Interview


class InterviewSerializer(serializers.ModelSerializer):

    job_title = serializers.CharField(
        source='application.job.title',
        read_only=True
    )

    job_seeker_name = serializers.CharField(
        source='application.job_seeker.username',
        read_only=True
    )

    class Meta:
        model = Interview

        fields = [
            'id',
            'application',
            'job_title',
            'job_seeker_name',
            'interview_date',
            'interview_time',
            'interview_mode',
            'meeting_link',
            'location',
            'status',
            'recruiter_notes',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'status',
            'created_at',
            'updated_at',
        ]

    def validate(self, attrs):

        interview_date = attrs.get(
            'interview_date',
            getattr(self.instance, 'interview_date', None)
        )

        interview_time = attrs.get(
            'interview_time',
            getattr(self.instance, 'interview_time', None)
        )

        interview_mode = attrs.get(
            'interview_mode',
            getattr(self.instance, 'interview_mode', None)
        )

        meeting_link = attrs.get(
            'meeting_link',
            getattr(self.instance, 'meeting_link', None)
        )

        location = attrs.get(
            'location',
            getattr(self.instance, 'location', None)
        )

        if interview_date and interview_date < timezone.localdate():
            raise serializers.ValidationError(
                {"interview_date": "Interview date cannot be in the past."}
            )

        if interview_date == timezone.localdate() and interview_time:
            current_time = timezone.localtime().time()

            if interview_time <= current_time:
                raise serializers.ValidationError(
                    {"interview_time": "Interview time must be in the future."}
                )

        if interview_mode == 'online' and not meeting_link:
            raise serializers.ValidationError(
                {"meeting_link": "Meeting link is required for online interviews."}
            )

        if interview_mode == 'offline' and not location:
            raise serializers.ValidationError(
                {"location": "Location is required for offline interviews."}
            )

        return attrs
