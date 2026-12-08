
from rest_framework import serializers
from django.utils import timezone

from .models import JobCategory, JobPosting
from companies.models import Company


# COMPANY DETAILS SERIALIZER

class JobCompanySerializer(serializers.ModelSerializer):

    class Meta:
        model = Company
        fields = (
            'id',
            'company_name',
            'location',
            'website',
            'logo',
        )


# JOB CATEGORY SERIALIZER

class JobCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = JobCategory
        fields = '__all__'

        read_only_fields = (
            'id',
            'created_at',
            'updated_at',
        )

    def validate_category_name(self, value):

        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Category name cannot be empty."
            )

        return value


# JOB POSTING SERIALIZER

class JobPostingSerializer(serializers.ModelSerializer):

    company_details = JobCompanySerializer(
        source='company',
        read_only=True
    )

    category_details = JobCategorySerializer(
        source='category',
        read_only=True
    )

    company = serializers.PrimaryKeyRelatedField(
        queryset=Company.objects.all()
    )

    category = serializers.PrimaryKeyRelatedField(
        queryset=JobCategory.objects.all()
    )

    class Meta:
        model = JobPosting
        fields = '__all__'

        read_only_fields = (
            'id',
            'recruiter',
            'created_at',
            'updated_at',
            'approval_status',
        )

    def validate_title(self, value):

        if not value.strip():
            raise serializers.ValidationError(
                "Job title cannot be empty."
            )

        return value.strip()

    def validate_application_deadline(self, value):

        if value < timezone.localdate():
            raise serializers.ValidationError(
                "Application deadline cannot be in the past."
            )

        return value

    def validate_vacancies(self, value):

        if value < 1:
            raise serializers.ValidationError(
                "Vacancies must be at least 1."
            )

        return value

    def validate_experience_years(self, value):

        if value < 0:
            raise serializers.ValidationError(
                "Experience years cannot be negative."
            )

        return value

    def validate(self, attrs):

        salary_min = attrs.get(
            'salary_min',
            getattr(self.instance, 'salary_min', None)
        )

        salary_max = attrs.get(
            'salary_max',
            getattr(self.instance, 'salary_max', None)
        )

        if (
            salary_min is not None
            and salary_max is not None
            and salary_max < salary_min
        ):
            raise serializers.ValidationError({
                'salary_max': 'Maximum salary cannot be less than minimum salary.'
            })

        return attrs
