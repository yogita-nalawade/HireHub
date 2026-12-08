
from django.contrib import admin
from .models import JobSeekerProfile, Education, Skill, WorkExperience


@admin.register(JobSeekerProfile)
class JobSeekerProfileAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'full_name',
        'city',
        'highest_qualification',
        'experience_years',
        'created_at',
    )

    search_fields = (
        'full_name',
        'city',
        'skills',
    )

    list_filter = (
        'city',
        'highest_qualification',
    )


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'profile',
        'qualification',
        'institution',
        'field_of_study',
        'start_year',
        'end_year',
        'grade',
    )

    search_fields = (
        'qualification',
        'institution',
        'field_of_study',
    )

    list_filter = (
        'qualification',
        'end_year',
    )


@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'profile',
        'skill_name',
        'skill_type',
        'proficiency_level',
        'created_at',
    )

    search_fields = (
        'skill_name',
        'skill_type',
    )

    list_filter = (
        'skill_type',
        'proficiency_level',
    )


@admin.register(WorkExperience)
class WorkExperienceAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'profile',
        'company_name',
        'job_title',
        'employment_type',
        'start_date',
        'end_date',
        'currently_working',
    )

    search_fields = (
        'company_name',
        'job_title',
        'location',
    )

    list_filter = (
        'employment_type',
        'currently_working',
    )
