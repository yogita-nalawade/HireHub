
from rest_framework import serializers
from django.utils import timezone

from .models import (
    JobSeekerProfile,
    Education,
    Skill,
    WorkExperience
)


# JOB SEEKER PROFILE SERIALIZER

class JobSeekerProfileSerializer(serializers.ModelSerializer):

    class Meta:
        model = JobSeekerProfile
        fields = '__all__'
        read_only_fields = ('user',)

    # Resume PDF security validation
    def validate_resume(self, value):

        if value:

            # Check file extension
            if not value.name.lower().endswith('.pdf'):
                raise serializers.ValidationError(
                    "Only PDF files are allowed."
                )

            # Maximum file size: 5 MB
            max_file_size = 5 * 1024 * 1024

            if value.size > max_file_size:
                raise serializers.ValidationError(
                    "Resume file size cannot exceed 5 MB."
                )

            # Check actual PDF file signature
            file_header = value.read(5)

            value.seek(0)

            if file_header != b'%PDF-':
                raise serializers.ValidationError(
                    "Invalid PDF file. Please upload a valid PDF document."
                )

        return value


# EDUCATION SERIALIZER

class EducationSerializer(serializers.ModelSerializer):

    class Meta:
        model = Education
        fields = '__all__'
        read_only_fields = ('profile',)

    def validate_start_year(self, value):

        current_year = timezone.now().year

        if value and value < 1900:
            raise serializers.ValidationError(
                "Start year must be 1900 or later."
            )

        if value and value > current_year:
            raise serializers.ValidationError(
                "Start year cannot be in the future."
            )

        return value

    def validate_end_year(self, value):

        current_year = timezone.now().year

        if value and value < 1900:
            raise serializers.ValidationError(
                "End year must be 1900 or later."
            )

        if value and value > current_year:
            raise serializers.ValidationError(
                "End year cannot be in the future."
            )

        return value

    def validate(self, data):

        start_year = data.get(
            'start_year',
            getattr(self.instance, 'start_year', None)
        )

        end_year = data.get(
            'end_year',
            getattr(self.instance, 'end_year', None)
        )

        if start_year and end_year:

            if end_year < start_year:
                raise serializers.ValidationError({
                    'end_year': 'End year cannot be earlier than start year.'
                })

        return data


# SKILL SERIALIZER

class SkillSerializer(serializers.ModelSerializer):

    class Meta:
        model = Skill
        fields = '__all__'
        read_only_fields = ('profile',)

    def validate_skill_name(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Skill name cannot be empty."
            )

        profile = self.context.get('profile')

        if profile:

            existing_skills = Skill.objects.filter(
                profile=profile,
                skill_name__iexact=value
            )

            if self.instance:
                existing_skills = existing_skills.exclude(
                    id=self.instance.id
                )

            if existing_skills.exists():
                raise serializers.ValidationError(
                    "This skill already exists in your profile."
                )

        return value


# WORK EXPERIENCE SERIALIZER

class WorkExperienceSerializer(serializers.ModelSerializer):

    class Meta:
        model = WorkExperience
        fields = '__all__'
        read_only_fields = ('profile',)

    def validate_start_date(self, value):

        if value > timezone.localdate():
            raise serializers.ValidationError(
                "Start date cannot be in the future."
            )

        return value

    def validate_end_date(self, value):

        if value and value > timezone.localdate():
            raise serializers.ValidationError(
                "End date cannot be in the future."
            )

        return value

    def validate(self, data):

        start_date = data.get(
            'start_date',
            getattr(self.instance, 'start_date', None)
        )

        end_date = data.get(
            'end_date',
            getattr(self.instance, 'end_date', None)
        )

        currently_working = data.get(
            'currently_working',
            getattr(self.instance, 'currently_working', False)
        )

        if start_date and end_date:

            if end_date < start_date:
                raise serializers.ValidationError({
                    'end_date': 'End date cannot be earlier than start date.'
                })

        if currently_working and end_date:
            raise serializers.ValidationError({
                'end_date': 'End date must be empty if currently working.'
            })

        return data
