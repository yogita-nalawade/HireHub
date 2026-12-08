
from rest_framework import serializers
from .models import JobApplication


class JobApplicationSerializer(serializers.ModelSerializer):

    job_title = serializers.CharField(
        source='job.title',
        read_only=True
    )

    job_seeker_name = serializers.CharField(
        source='job_seeker.username',
        read_only=True
    )

    candidate_full_name = serializers.SerializerMethodField()
    candidate_email = serializers.EmailField(
        source='job_seeker.email',
        read_only=True
    )
    candidate_phone = serializers.CharField(
        source='job_seeker.phone_number',
        read_only=True
    )
    candidate_skills = serializers.SerializerMethodField()
    candidate_experience_years = serializers.SerializerMethodField()

    class Meta:
        model = JobApplication
        fields = [
            'id',
            'job',
            'job_title',
            'job_seeker',
            'job_seeker_name',
            'candidate_full_name',
            'candidate_email',
            'candidate_phone',
            'candidate_skills',
            'candidate_experience_years',
            'resume',
            'cover_letter',
            'status',
            'applied_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'job_seeker',
            'status',
            'applied_at',
            'updated_at',
        ]

    def get_candidate_full_name(self, obj):
        profile = getattr(obj.job_seeker, 'job_seeker_profile', None)

        if profile:
            return profile.full_name

        return obj.job_seeker.username

    def get_candidate_skills(self, obj):
        profile = getattr(obj.job_seeker, 'job_seeker_profile', None)

        if profile:
            return profile.skills

        return ''

    def get_candidate_experience_years(self, obj):
        profile = getattr(obj.job_seeker, 'job_seeker_profile', None)

        if profile:
            return profile.experience_years

        return 0
